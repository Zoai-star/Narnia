/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { WardrobeItem, MannequinState, OutfitCombination, StylePersona, UserProfile } from './types';
import { LEGACY_DEFAULT_IDS } from './data/defaultWardrobe';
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
import { AuthScreen } from './components/AuthScreen';
import { AccountProfileModal } from './components/AccountProfileModal';
import { fetchServerWardrobe, saveServerWardrobe, fetchCurrentProfile } from './services/api';

// Helper to get user-specific storage key
function getUserStorageKey(userId?: string): string {
  return userId ? `narnia_wardrobe_user_${userId}_v1` : 'narnia_wardrobe_universal_backup_v1';
}

// Scanner to recover user items from storage
function loadUserStorageItems(userId: string): WardrobeItem[] {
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
            !LEGACY_DEFAULT_IDS.has(item.id) &&
            !seenIds.has(item.id)
          ) {
            seenIds.add(item.id);
            allItems.push(item);
          }
        });
      }
    } catch (e) {
      // Ignore parse errors
    }
  };

  try {
    const userKey = getUserStorageKey(userId);
    checkPayload(localStorage.getItem(userKey));
    checkPayload(sessionStorage.getItem(userKey));
  } catch (err) {
    console.error('Error reading user storage:', err);
  }

  return allItems;
}

export default function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const savedUserStr = localStorage.getItem('narnia_auth_user_v1');
      if (savedUserStr) {
        return JSON.parse(savedUserStr);
      }
    } catch (e) {
      console.error('Failed to parse saved user:', e);
    }
    return null;
  });

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('wardrobe');
  const [mannequin, setMannequin] = useState<MannequinState>({});
  const [currentOutfitInfo, setCurrentOutfitInfo] = useState<OutfitCombination | undefined>(
    undefined
  );
  const [stylePersona, setStylePersona] = useState<StylePersona | undefined>(undefined);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isStorageManagerOpen, setIsStorageManagerOpen] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);

  // Wardrobe state scoped to currentUser
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(() => {
    if (!currentUser) return [];
    try {
      const saved = loadUserStorageItems(currentUser.id);
      return saved.map((item) => {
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
    } catch (e) {
      console.error('Failed to parse saved user wardrobe:', e);
    }
    return [];
  });

  // Verify and sync profile on boot if logged in
  useEffect(() => {
    if (currentUser) {
      fetchCurrentProfile(currentUser.id).then((verifiedProfile) => {
        if (verifiedProfile) {
          setCurrentUser(verifiedProfile);
          localStorage.setItem('narnia_auth_user_v1', JSON.stringify(verifiedProfile));
        }
      });
    }
  }, []);

  // Sync user's server vault whenever currentUser changes or mounts
  useEffect(() => {
    if (!currentUser) {
      setWardrobe([]);
      return;
    }

    async function loadUserServerWardrobe() {
      if (!currentUser) return;
      const serverItems = await fetchServerWardrobe(currentUser.id);
      if (serverItems && Array.isArray(serverItems)) {
        const userItemsOnly = serverItems.filter(
          (item) => !LEGACY_DEFAULT_IDS.has(item.id)
        );
        setWardrobe((currentLocal) => {
          const existingIds = new Set(currentLocal.map((i) => i.id));
          const newFromServer = userItemsOnly.filter((i) => !existingIds.has(i.id));
          if (newFromServer.length > 0) {
            return [...currentLocal, ...newFromServer];
          }
          if (userItemsOnly.length > 0 && currentLocal.length === 0) {
            return userItemsOnly;
          }
          return currentLocal;
        });
      }
    }

    loadUserServerWardrobe();
  }, [currentUser?.id]);

  // Persist wardrobe changes strictly for currentUser
  useEffect(() => {
    if (!currentUser) return;

    try {
      const jsonStr = JSON.stringify(wardrobe);
      const userKey = getUserStorageKey(currentUser.id);
      localStorage.setItem(userKey, jsonStr);
      sessionStorage.setItem(userKey, jsonStr);

      // Save to user-scoped server disk file
      saveServerWardrobe(wardrobe, currentUser.id);
    } catch (e) {
      console.error('Failed to save user wardrobe to storage:', e);
    }
  }, [wardrobe, currentUser]);

  const handleAuthenticated = (user: UserProfile, token: string) => {
    setCurrentUser(user);
    localStorage.setItem('narnia_auth_user_v1', JSON.stringify(user));
    localStorage.setItem('narnia_auth_token_v1', token);

    // Load user's saved items or start with clear slate
    const userItems = loadUserStorageItems(user.id);
    setWardrobe(userItems);
    setMannequin({});
    setCurrentOutfitInfo(undefined);
    setActiveTab('wardrobe');
  };

  const handleSignOut = useCallback(() => {
    localStorage.removeItem('narnia_auth_user_v1');
    localStorage.removeItem('narnia_auth_token_v1');
    setCurrentUser(null);
    setWardrobe([]);
    setMannequin({});
    setCurrentOutfitInfo(undefined);
    setStylePersona(undefined);
    setIsAccountModalOpen(false);
  }, []);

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
      const customOnly = prev.filter((item) => !LEGACY_DEFAULT_IDS.has(item.id));
      const removedCount = prev.length - customOnly.length;
      setRecoveryMessage(
        removedCount > 0
          ? `Removed ${removedCount} sample items. Your closet now contains only your uploaded clothes!`
          : `Your closet contains 100% your own items!`
      );
      return customOnly;
    });
  };

  const handleRecoverStorage = () => {
    if (!currentUser) return;
    const allFound = loadUserStorageItems(currentUser.id);
    setWardrobe((prev) => {
      const existingIds = new Set(prev.map((i) => i.id));
      const newlyRecovered = allFound.filter((item) => !existingIds.has(item.id));
      const merged = [...prev, ...newlyRecovered];
      setRecoveryMessage(
        newlyRecovered.length > 0
          ? `Recovered ${newlyRecovered.length} items from your vault! Total closet count: ${merged.length}.`
          : `Scanned your vault (${allFound.length} items found). Your closet is already up to date!`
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
    downloadAnchor.setAttribute('download', `${currentUser?.username || 'my'}-wardrobe-backup.json`);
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

  // IF USER IS NOT SIGNED IN: RENDER THE CLEAR SLATE AUTH SCREEN
  if (!currentUser) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2A26] flex flex-col font-sans selection:bg-[#EAE4D8] selection:text-[#2D2A26]">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenStorageManager={() => setIsStorageManagerOpen(true)}
        onOpenAccount={() => setIsAccountModalOpen(true)}
        onSignOut={handleSignOut}
        user={currentUser}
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
          if (currentUser) {
            saveServerWardrobe(wardrobe, currentUser.id);
          }
        }}
      />

      {/* Account Profile Modal */}
      {isAccountModalOpen && currentUser && (
        <AccountProfileModal
          user={currentUser}
          totalItems={wardrobe.length}
          onClose={() => setIsAccountModalOpen(false)}
          onSignOut={handleSignOut}
        />
      )}
    </div>
  );
}
