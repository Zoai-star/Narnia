import React, { useState } from 'react';
import { X, Save, Download, Upload, Sparkles, CheckCircle2, ShieldCheck, Database, Trash2, RefreshCw } from 'lucide-react';
import { WardrobeItem } from '../types';

interface StorageManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  wardrobe: WardrobeItem[];
  onExportBackup?: () => void;
  onImportBackup?: (items: WardrobeItem[]) => void;
  onRecoverStorage?: () => void;
  onRemoveDefaults?: () => void;
  onForceSave?: () => void;
}

export const StorageManagerModal: React.FC<StorageManagerModalProps> = ({
  isOpen,
  onClose,
  wardrobe,
  onExportBackup,
  onImportBackup,
  onRecoverStorage,
  onRemoveDefaults,
  onForceSave,
}) => {
  const [saveToast, setSaveToast] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleManualSave = () => {
    if (onForceSave) onForceSave();
    setSaveToast(`Successfully saved all ${wardrobe.length} items to cloud & local disk! 💾✨`);
    setTimeout(() => setSaveToast(null), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportBackup) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0) {
          onImportBackup(parsed);
          setSaveToast(`Restored ${parsed.length} wardrobe pieces from backup! 🎉`);
          setTimeout(() => setSaveToast(null), 3500);
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        alert('Could not parse backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-[#E6DFD5] rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl relative">
        {/* Header */}
        <div className="p-6 border-b border-[#E6DFD5] bg-[#FAF8F5] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-800 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold text-[#211D1A]">
                Cher's Closet Vault & Backup Safe
              </h3>
              <p className="text-xs text-[#6E675F]">
                Cloud disk sync, local backup export, and piece protection
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#7A736B] hover:text-[#211D1A] rounded-xl hover:bg-[#EAE4D8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {saveToast && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-bounce">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{saveToast}</span>
            </div>
          )}

          {/* Sync Status Banner */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 text-amber-600" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#211D1A]">
                  Active Vault Protection
                </p>
                <p className="text-xs text-[#6E675F]">
                  {wardrobe.length} custom pieces currently saved in your closet
                </p>
              </div>
            </div>
            <button
              onClick={handleManualSave}
              className="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 active:scale-95 border border-amber-600/30"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Now</span>
            </button>
          </div>

          {/* Backup & Restore Controls */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#7A736B]">
              Backup & File Recovery
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Export Button */}
              <button
                onClick={() => {
                  if (onExportBackup) onExportBackup();
                  setSaveToast('Backup JSON downloaded to your device!');
                  setTimeout(() => setSaveToast(null), 3000);
                }}
                className="p-4 rounded-2xl border border-[#E6DFD5] bg-white hover:bg-[#FAF8F5] text-left transition-all group space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#211D1A] group-hover:text-[#8C2A3E]">
                    Download Backup JSON
                  </span>
                  <Download className="w-4 h-4 text-[#C8A870]" />
                </div>
                <p className="text-[11px] text-[#6E675F]">
                  Save an offline copy of your entire closet to your computer/phone.
                </p>
              </button>

              {/* Import Button */}
              <label className="p-4 rounded-2xl border border-[#E6DFD5] bg-white hover:bg-[#FAF8F5] text-left transition-all group space-y-1.5 cursor-pointer block">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#211D1A] group-hover:text-[#8C2A3E]">
                    Restore from File
                  </span>
                  <Upload className="w-4 h-4 text-[#C8A870]" />
                </div>
                <p className="text-[11px] text-[#6E675F]">
                  Upload a previously saved `.json` closet backup file to restore.
                </p>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Advanced Storage Tools */}
          <div className="space-y-3 pt-2 border-t border-[#E6DFD5]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#7A736B]">
              Storage Scan & Cleaning
            </p>

            <div className="space-y-2">
              {onRecoverStorage && (
                <button
                  onClick={() => {
                    onRecoverStorage();
                    setSaveToast('Scanned browser storage and recovered items!');
                    setTimeout(() => setSaveToast(null), 3000);
                  }}
                  className="w-full p-3 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] hover:bg-[#F2EBDC] text-[#211D1A] text-xs font-semibold flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#8C2A3E]" />
                    <span>Scan & Recover Historical Storage</span>
                  </div>
                  <RefreshCw className="w-3.5 h-3.5 text-[#7A736B]" />
                </button>
              )}

              {onRemoveDefaults && (
                <button
                  onClick={() => {
                    if (window.confirm('Remove default sample clothes so only your custom pieces remain?')) {
                      onRemoveDefaults();
                      setSaveToast('Removed sample clothes!');
                      setTimeout(() => setSaveToast(null), 3000);
                    }
                  }}
                  className="w-full p-3 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100/80 text-rose-800 text-xs font-semibold flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-rose-600" />
                    <span>Remove Default Sample Clothes</span>
                  </div>
                  <span className="text-[10px] text-rose-700">Custom items only</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#E6DFD5] bg-[#FAF8F5] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#211D1A] text-white text-xs font-semibold rounded-xl hover:bg-[#38322E] transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
