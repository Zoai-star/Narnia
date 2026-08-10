/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { WardrobeItem, MannequinState, OutfitCombination, StylePersona } from './types';
import { DEFAULT_WARDROBE } from './data/defaultWardrobe';
import { getBrandLogoUrl } from './utils/brandLogos';
import { Navbar, ActiveTab } from './components/Navbar';
import { WardrobeGridView } from './components/WardrobeGridView';
import { MannequinStudio } from './components/MannequinStudio';
import { DecideCombinationsView } from './components/DecideCombinationsView';
import { StylePersonaView } from './components/StylePersonaView';
import { SchoolStylistView } from './components/SchoolStylistView';
import { UnusedAuditView } from './components/UnusedAuditView';
import { UploadModal } from './components/UploadModal';
import { StorageManagerModal } from './components/StorageManagerModal';
import { fetchServerWardrobe, saveServerWardrobe } from './services/api';

const DEFAULT_IDS = new Set(DEFAULT_WARDROBE.map((item) => item.id));

// Universal scanner to recover items across all historical keys and storage layers
function scanAllStorageForItems(): WardrobeItem[] {
  const allItems: WardrobeItem[] = [];
  const seenIds = new Set<string>();

  const checkPayload = (payload: string | null) => {
    if (!payload) return;
    try {
      const parsed = JSON.parse(payload);
      if (Array.isArray(parsed)) {
        parsed.forEach((item: any) => {
          if (
            item &&
            typeof item === 'object' &&
            item.id &&
            item.name &&
            item.category &&
            !seenIds.has(item.id)
          ) {
            seenIds.add(item.id);
            allItems.push(item);
          }
        });
      }
    } catch (e) {
      // Ignore parse errors from non-JSON entries
    }
  };

  try {
    // 1. Scan EVERY key in localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        checkPayload(localStorage.getItem(key));
      }
    }
    // 2. Scan sessionStorage
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key) {
        checkPayload(sessionStorage.getItem(key));
      }
    }
    // 3. Check window.name backup if available
    if (window.name && (window.name.startsWith('{') || window.name.startsWith('['))) {
      checkPayload(window.name);
    }
  } catch (err) {
    console.error('Error scanning browser storage:', err);
  }

  return allItems;
}

export default function App() {
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(() => {
    try {
      const scanned = scanAllStorageForItems();
      if (scanned.length > 0) {
        // Map of latest clean product-only images for default items
        const defaultImageMap = new Map(DEFAULT_WARDROBE.map((i) => [i.id, i.imageUrl]));
        const updatedScanned = scanned.map((item) => {
          if (defaultImageMap.has(item.id)) {
            return { ...item, imageUrl: defaultImageMap.get(item.id)! };
          }
          // If item image was the brunette man or contains edikted/brand without valid product image
          if (
            item.imageUrl?.includes('photo-1507679799987-c73779587ccf') ||
            (item.name?.toLowerCase().includes('edikted') && item.imageUrl?.includes('unsplash.com'))
          ) {
            return {
              ...item,
              imageUrl: getBrandLogoUrl(item.sourceLink || item.name),
            };
          }
          return item;
        });
        return updatedScanned;
      }
    } catch (e) {
      console.error('Failed to parse saved wardrobe:', e);
    }
    return DEFAULT_WARDROBE;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('wardrobe');
  const [mannequin, setMannequin] = useState<MannequinState>({});
  const [currentOutfitInfo, setCurrentOutfitInfo] = useState<OutfitCombination | undefined>(
    undefined
  );
  const [stylePersona, setStylePersona] = useState<StylePersona | undefined>(undefined);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isStorageManagerOpen, setIsStorageManagerOpen] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);

  // Initial server sync to restore custom clothes even across browser clears/iframe resets
  useEffect(() => {
    async function loadServerWardrobe() {
      const serverItems = await fetchServerWardrobe();
      if (serverItems && serverItems.length > 0) {
        setWardrobe((currentLocal) => {
          // Merge local and server items so nothing is lost
          const existingIds = new Set(currentLocal.map((i) => i.id));
          const newFromServer = serverItems.filter((i) => !existingIds.has(i.id));
          if (newFromServer.length > 0) {
            return [...currentLocal, ...newFromServer];
          }
          // If server has items and local is only defaults, prefer server items
          const customServerOnly = serverItems.filter((i) => !DEFAULT_IDS.has(i.id));
          const customLocalOnly = currentLocal.filter((i) => !DEFAULT_IDS.has(i.id));
          if (customServerOnly.length > customLocalOnly.length) {
            return serverItems;
          }
          return currentLocal;
        });
      }
    }
    loadServerWardrobe();
  }, []);

  // Multi-layer persistence to protect wardrobe against iframe/preview resets
  useEffect(() => {
    try {
      const jsonStr = JSON.stringify(wardrobe);
      localStorage.setItem('wardrobe_studio_items_user_v1', jsonStr);
      localStorage.setItem('narnia_wardrobe_universal_backup_v1', jsonStr);
      localStorage.setItem('wardrobe_backup_latest', jsonStr);
      sessionStorage.setItem('wardrobe_studio_items_user_v1', jsonStr);
      window.name = jsonStr;
      
      // Save to server disk as well!
      saveServerWardrobe(wardrobe);
    } catch (e) {
      console.error('Failed to save wardrobe to storage:', e);
    }
  }, [wardrobe]);

  // Calculate unused count (items where lastWornDate is >= 90 days ago)
  const calculateUnusedCount = () => {
    const today = new Date();
    return wardrobe.filter((item) => {
      const wornDate = new Date(item.lastWornDate);
      const diffTime = Math.max(0, today.getTime() - wornDate.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      return diffDays >= 90;
    }).length;
  };

  const unusedCount = calculateUnusedCount();

  const handleAddItem = (newItem: WardrobeItem) => {
    setWardrobe((prev) => [newItem, ...prev]);
    setActiveTab('wardrobe');
  };

  const handleDeleteItem = (id: string) => {
    setWardrobe((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateItem = (updatedItem: WardrobeItem) => {
    setWardrobe((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  const handleRemoveDefaults = () => {
    setWardrobe((prev) => {
      const customOnly = prev.filter((item) => !DEFAULT_IDS.has(item.id));
      const removedCount = prev.length - customOnly.length;
      setRecoveryMessage(
        removedCount > 0
          ? `Removed ${removedCount} default sample items. Your closet now contains only your uploaded clothes!`
          : `No default sample items found — your closet is already 100% your own!`
      );
      return customOnly;
    });
  };

  const handleRecoverStorage = () => {
    const allFound = scanAllStorageForItems();
    setWardrobe((prev) => {
      const existingIds = new Set(prev.map((i) => i.id));
      const newlyRecovered = allFound.filter((item) => !existingIds.has(item.id));
      const merged = [...prev, ...newlyRecovered];
      setRecoveryMessage(
        newlyRecovered.length > 0
          ? `Recovered ${newlyRecovered.length} items from your browser storage history! Total closet count: ${merged.length}.`
          : `Scanned all storage keys (${allFound.length} items found). Your closet is already up to date!`
      );
      return merged;
    });
  };

  const handleExportBackup = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(wardrobe, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'my-wardrobe-backup.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportBackup = (items: WardrobeItem[]) => {
    setWardrobe(items);
  };

  const handleEquipOnMannequin = (item: WardrobeItem) => {
    setMannequin((prev) => {
      const next = { ...prev };
      if (item.category === 'accessory') next.accessoryId = item.id;
      if (item.category === 'outerwear') next.outerwearId = item.id;
      if (item.category === 'top') next.topId = item.id;
      if (item.category === 'bottom') next.bottomId = item.id;
      if (item.category === 'footwear') next.footwearId = item.id;
      return next;
    });
    setActiveTab('mannequin');
  };

  const handleMarkWornToday = (itemIds: string[]) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setWardrobe((prev) =>
      prev.map((item) => {
        if (itemIds.includes(item.id)) {
          return { ...item, lastWornDate: todayStr };
        }
        return item;
      })
    );
  };

  const handleSelectCombinationForMannequin = (outfit: OutfitCombination) => {
    setMannequin({
      accessoryId: outfit.items.accessoryId,
      outerwearId: outfit.items.outerwearId,
      topId: outfit.items.topId,
      bottomId: outfit.items.bottomId,
      footwearId: outfit.items.footwearId,
    });
    setCurrentOutfitInfo(outfit);
    setActiveTab('mannequin');
  };

  const handleSendToMannequinFromAudit = (anchorItem: WardrobeItem) => {
    handleEquipOnMannequin(anchorItem);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2A26] flex flex-col font-sans selection:bg-[#EAE4D8] selection:text-[#2D2A26]">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenStorageManager={() => setIsStorageManagerOpen(true)}
        unusedCount={unusedCount}
        totalItems={wardrobe.length}
      />

      {/* Main Container */}
      <main className="flex-1 pb-16">
        {activeTab === 'wardrobe' && (
          <WardrobeGridView
            wardrobe={wardrobe}
            onOpenUpload={() => setIsUploadOpen(true)}
            onEquipOnMannequin={handleEquipOnMannequin}
            onMarkWornToday={handleMarkWornToday}
            onDeleteItem={handleDeleteItem}
            onUpdateItem={handleUpdateItem}
            onRemoveDefaults={handleRemoveDefaults}
            onRecoverStorage={handleRecoverStorage}
            recoveryMessage={recoveryMessage}
            onDismissRecoveryMessage={() => setRecoveryMessage(null)}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
          />
        )}

        {activeTab === 'mannequin' && (
          <MannequinStudio
            wardrobe={wardrobe}
            mannequin={mannequin}
            onUpdateMannequin={setMannequin}
            onMarkWornToday={handleMarkWornToday}
            currentOutfitInfo={currentOutfitInfo}
            onSetOutfitInfo={setCurrentOutfitInfo}
          />
        )}

        {activeTab === 'decide' && (
          <DecideCombinationsView
            wardrobe={wardrobe}
            onSelectCombinationForMannequin={handleSelectCombinationForMannequin}
          />
        )}

        {activeTab === 'school' && (
          <SchoolStylistView
            wardrobe={wardrobe}
            onSelectCombinationForMannequin={handleSelectCombinationForMannequin}
            onMarkWornToday={handleMarkWornToday}
          />
        )}

        {activeTab === 'style' && (
          <StylePersonaView
            wardrobe={wardrobe}
            persona={stylePersona}
            onSavePersona={setStylePersona}
          />
        )}

        {activeTab === 'audit' && (
          <UnusedAuditView
            wardrobe={wardrobe}
            onMarkWornToday={handleMarkWornToday}
            onSendToMannequin={handleSendToMannequinFromAudit}
          />
        )}
      </main>

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddItem={handleAddItem}
      />

      {/* Storage Vault & Backup Modal */}
      <StorageManagerModal
        isOpen={isStorageManagerOpen}
        onClose={() => setIsStorageManagerOpen(false)}
        wardrobe={wardrobe}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onRecoverStorage={handleRecoverStorage}
        onRemoveDefaults={handleRemoveDefaults}
        onForceSave={() => {
          saveServerWardrobe(wardrobe);
        }}
      />
    </div>
  );
}

