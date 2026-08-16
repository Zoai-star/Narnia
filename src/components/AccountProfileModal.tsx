import React from 'react';
import { UserProfile } from '../types';
import { User, Mail, Calendar, ShieldCheck, LogOut, X, Sparkles, Shirt, Trash2 } from 'lucide-react';

interface AccountProfileModalProps {
  user: UserProfile;
  totalItems: number;
  onClose: () => void;
  onSignOut: () => void;
}

export const AccountProfileModal: React.FC<AccountProfileModalProps> = ({
  user,
  totalItems,
  onClose,
  onSignOut,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#FAF8F5] border border-[#E6DFD5] rounded-2xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden">
        {/* Header background accent */}
        <div
          className="absolute top-0 left-0 right-0 h-24 opacity-20"
          style={{ backgroundColor: user.avatarColor || '#F59E0B' }}
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-white/80 hover:bg-white text-[#7A736B] hover:text-[#211D1A] border border-[#E5DFD4] shadow-xs z-10 transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Avatar & User Details */}
        <div className="relative pt-6 flex flex-col items-center text-center">
          <div
            className="w-20 h-20 rounded-2xl border-4 border-white shadow-md flex items-center justify-center text-white text-2xl font-bold font-serif mb-3"
            style={{ backgroundColor: user.avatarColor || '#F59E0B' }}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>

          <h3 className="font-serif text-xl font-bold text-[#211D1A]">
            {user.name}
          </h3>
          <p className="text-xs font-mono text-[#7A736B] mt-0.5">
            @{user.username || 'narnia_member'}
          </p>

          <span className="mt-2 text-[10px] uppercase font-mono tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-amber-700" />
            <span>NARNIA VAULT MEMBER</span>
          </span>
        </div>

        {/* Account Details Box */}
        <div className="mt-6 space-y-3 bg-white border border-[#E5DFD4] rounded-xl p-4 text-xs">
          <div className="flex items-center justify-between py-1 border-b border-[#F3EFE9]">
            <div className="flex items-center gap-2 text-[#7A736B]">
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </div>
            <span className="font-medium text-[#211D1A]">{user.email}</span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-[#F3EFE9]">
            <div className="flex items-center gap-2 text-[#7A736B]">
              <Shirt className="w-3.5 h-3.5" />
              <span>Wardrobe Items</span>
            </div>
            <span className="font-bold text-[#211D1A] bg-[#F3EFE9] px-2 py-0.5 rounded-full">
              {totalItems} custom pieces
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-[#F3EFE9]">
            <div className="flex items-center gap-2 text-[#7A736B]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Member Since</span>
            </div>
            <span className="text-[#211D1A]">
              {user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : 'Active Member'}
            </span>
          </div>

          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-2 text-[#7A736B]">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Storage Policy</span>
            </div>
            <span className="font-medium text-emerald-700">Clear Slate Vault</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl border border-rose-200 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out (Clear Slate on Next Visit)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
