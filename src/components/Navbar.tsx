import React from 'react';
import { Shirt, Sparkles, CalendarClock, UserCheck, Plus, Layers, Compass, GraduationCap, Database, CheckCircle2, User, LogOut } from 'lucide-react';
import { UserProfile } from '../types';

export type ActiveTab = 'wardrobe' | 'mannequin' | 'decide' | 'school' | 'style' | 'audit';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenUpload: () => void;
  onOpenStorageManager?: () => void;
  onOpenAccount?: () => void;
  onSignOut?: () => void;
  user?: UserProfile | null;
  unusedCount: number;
  totalItems: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenUpload,
  onOpenStorageManager,
  onOpenAccount,
  onSignOut,
  user,
  unusedCount,
  totalItems,
}) => {
  const navItems = [
    {
      id: 'wardrobe' as ActiveTab,
      label: 'My Wardrobe',
      icon: <Shirt className="w-4 h-4" />,
      badge: totalItems,
    },
    {
      id: 'mannequin' as ActiveTab,
      label: 'Mannequin Studio',
      icon: <Layers className="w-4 h-4" />,
      badge: undefined,
    },
    {
      id: 'decide' as ActiveTab,
      label: 'Help Me Decide',
      icon: <Compass className="w-4 h-4" />,
      badge: undefined,
    },
    {
      id: 'school' as ActiveTab,
      label: 'School Outfits',
      icon: <GraduationCap className="w-4 h-4 text-amber-700" />,
      badge: 'NEW',
      highlight: true,
    },
    {
      id: 'style' as ActiveTab,
      label: 'My Style ID',
      icon: <UserCheck className="w-4 h-4" />,
      badge: undefined,
    },
    {
      id: 'audit' as ActiveTab,
      label: '3-Month Audit',
      icon: <CalendarClock className="w-4 h-4" />,
      badge: unusedCount > 0 ? unusedCount : undefined,
      alert: unusedCount > 0,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 text-[#211D1A] border-b border-[#E6DFD5] shadow-xs backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center shadow-xs">
              <Shirt className="w-5 h-5 text-amber-700 stroke-[2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#211D1A]">
                  Narnia
                </h1>
                <span className="text-[10px] uppercase font-mono tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 font-extrabold border border-amber-300 shadow-2xs">
                  ICONIC 90s VIRTUAL CLOSET
                </span>
              </div>
              <p className="text-xs text-[#7A736B] hidden sm:block font-medium">
                Clueless Digital Dressing Room • Match-O-Matic Vault
              </p>
            </div>
          </div>

          {/* Center Nav tabs (Desktop/Tablet) */}
          <nav className="hidden md:flex items-center gap-1 bg-[#F3EFE9] p-1 rounded-xl border border-[#E5DFD4] overflow-x-auto max-w-[60vw] lg:max-w-none">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-[#211D1A] font-semibold shadow-xs border border-[#E5DFD4]'
                      : 'text-[#6D675F] hover:text-[#211D1A] hover:bg-white/50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.alert
                          ? 'bg-rose-500 text-white animate-pulse'
                          : item.highlight
                          ? 'bg-amber-100 text-amber-800 border border-amber-300 font-extrabold'
                          : isActive
                          ? 'bg-[#EAE4D8] text-[#594E3E]'
                          : 'bg-[#EAE4D8]/80 text-[#6D675F]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right actions: User Profile, Storage Vault & Add Clothes Button */}
          <div className="flex items-center gap-2">
            {user && (
              <button
                onClick={onOpenAccount}
                className="flex items-center gap-2 px-2.5 py-1.5 bg-white hover:bg-[#F3EFE9] border border-[#E5DFD4] rounded-xl text-xs font-semibold text-[#211D1A] transition-all shadow-2xs group"
                title="View Account Profile"
              >
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[11px] font-bold shadow-2xs"
                  style={{ backgroundColor: user.avatarColor || '#F59E0B' }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden lg:inline max-w-[100px] truncate">{user.name}</span>
              </button>
            )}

            {onOpenStorageManager && (
              <button
                onClick={onOpenStorageManager}
                className="hidden xl:flex items-center gap-1.5 px-3 py-2 bg-pink-50 hover:bg-pink-100 text-pink-900 border border-pink-200 rounded-xl text-xs font-bold transition-all shadow-2xs"
                title="Manage Wardrobe Vault, Disk Saves & Backups"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-pink-600" />
                <span>Vault Saved</span>
              </button>
            )}

            <button
              onClick={onOpenUpload}
              className="flex items-center gap-2 px-3.5 sm:px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 font-bold rounded-xl shadow-xs transition-all text-xs sm:text-sm active:scale-95 border border-amber-600/30"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">+ Add Piece</span>
              <span className="sm:hidden">+ Add</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="flex md:hidden overflow-x-auto py-2.5 border-t border-[#EAE4D8] gap-1.5 no-scrollbar">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#8C2A3E] text-white shadow-xs font-semibold'
                    : 'bg-[#F3EFE9] text-[#6D675F] hover:bg-[#EBE5DA]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      item.alert
                        ? 'bg-rose-500 text-white'
                        : item.highlight
                        ? 'bg-amber-200 text-amber-900 font-extrabold'
                        : 'bg-[#EAE4D8] text-[#594E3E]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

