import React, { useState } from 'react';
import { Shirt, Sparkles, Lock, User, Mail, Key, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { UserProfile } from '../types';
import { loginUser, registerUser, guestLoginUser } from '../services/api';

interface AuthScreenProps {
  onAuthenticated: (user: UserProfile, token: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [selectedAvatarColor, setSelectedAvatarColor] = useState('#F59E0B');

  const avatarColorOptions = [
    { label: 'Amber Gold', hex: '#F59E0B' },
    { label: 'Rose Velvet', hex: '#E11D48' },
    { label: 'Burgundy', hex: '#881337' },
    { label: 'Emerald Sage', hex: '#059669' },
    { label: 'Classic Noir', hex: '#1C1917' },
    { label: 'Royal Indigo', hex: '#4F46E5' },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPassword.trim()) {
      setError('Please provide both username/email and password.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await loginUser({
        emailOrUsername: loginIdentifier.trim(),
        password: loginPassword,
      });
      if (res.user && res.token) {
        onAuthenticated(res.user, res.token);
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setError('Name, email, and password are required.');
      return;
    }
    if (regPassword.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await registerUser({
        name: regName.trim(),
        email: regEmail.trim(),
        username: regUsername.trim() || undefined,
        password: regPassword,
        avatarColor: selectedAvatarColor,
      });
      if (res.user && res.token) {
        onAuthenticated(res.user, res.token);
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await guestLoginUser();
      if (res.user && res.token) {
        onAuthenticated(res.user, res.token);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to start guest session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-amber-200">
      {/* Subtle 90s aesthetic ambient glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Brand Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 border border-amber-300 shadow-md mb-4 transform hover:scale-105 transition-transform">
            <Shirt className="w-8 h-8 text-amber-950 stroke-[2.2]" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#211D1A]">
            Narnia
          </h1>
          <div className="mt-1.5 flex items-center justify-center gap-2">
            <span className="text-[10px] uppercase font-mono tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 font-extrabold border border-amber-300 shadow-2xs">
              VIRTUAL CLOSET VAULT
            </span>
          </div>
          <p className="mt-2 text-sm text-[#7A736B] max-w-xs mx-auto">
            Sign in to access your private digital wardrobe. Brand new accounts start with a 100% clean slate.
          </p>
        </div>

        {/* Clear Slate Guarantee Badge */}
        <div className="mt-5 mx-4 sm:mx-0 bg-white/80 backdrop-blur-sm border border-[#E5DFD4] rounded-xl p-3 flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xs">
            <p className="font-bold text-[#211D1A]">Private & Clear Slate by Default</p>
            <p className="text-[#7A736B]">Zero default clothes loaded — ready for your own items only.</p>
          </div>
        </div>

        {/* Auth Card */}
        <div className="mt-6 mx-4 sm:mx-0 bg-white border border-[#E6DFD5] shadow-lg rounded-2xl p-6 sm:p-8">
          {/* Tab Switcher */}
          <div className="flex bg-[#F3EFE9] p-1 rounded-xl border border-[#E5DFD4] mb-6">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                tab === 'login'
                  ? 'bg-white text-[#211D1A] shadow-xs'
                  : 'text-[#7A736B] hover:text-[#211D1A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all ${
                tab === 'register'
                  ? 'bg-white text-[#211D1A] shadow-xs'
                  : 'text-[#7A736B] hover:text-[#211D1A]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-4 bg-rose-50 border border-rose-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#211D1A] uppercase tracking-wider mb-1.5">
                  Email or Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="cher@narnia.closet or cher"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DFD4] rounded-xl text-[#211D1A] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#211D1A] uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DFD4] rounded-xl text-[#211D1A] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 font-bold rounded-xl shadow-xs hover:shadow-md transition-all text-sm flex items-center justify-center gap-2 border border-amber-500/40 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Signing in to Vault...</span>
                  </>
                ) : (
                  <>
                    <span>Unlock Narnia Closet</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* REGISTER FORM */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#211D1A] uppercase tracking-wider mb-1.5">
                  Your Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Cher Horowitz"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DFD4] rounded-xl text-[#211D1A] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#211D1A] uppercase tracking-wider mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <span className="text-xs text-[#A8A29E] font-mono absolute left-3.5 top-1/2 -translate-y-1/2">@</span>
                  <input
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="cher_style"
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DFD4] rounded-xl text-[#211D1A] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#211D1A] uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="cher@beverlyhills.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DFD4] rounded-xl text-[#211D1A] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#211D1A] uppercase tracking-wider mb-1.5">
                  Set Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimum 4 characters"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DFD4] rounded-xl text-[#211D1A] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Avatar Color Picker */}
              <div>
                <label className="block text-xs font-bold text-[#211D1A] uppercase tracking-wider mb-1.5">
                  Avatar Theme Color
                </label>
                <div className="flex items-center gap-2">
                  {avatarColorOptions.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setSelectedAvatarColor(c.hex)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        selectedAvatarColor === c.hex
                          ? 'border-amber-950 scale-110 shadow-xs'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-amber-950 font-bold rounded-xl shadow-xs hover:shadow-md transition-all text-sm flex items-center justify-center gap-2 border border-amber-500/40 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Creating Vault...</span>
                  </>
                ) : (
                  <>
                    <span>Create Closet Account (Clear Slate)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5DFD4]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-[#A8A29E] font-medium tracking-wider">
                Or Instant Preview
              </span>
            </div>
          </div>

          {/* Instant Guest Demo Button */}
          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={loading}
            className="w-full py-2.5 bg-[#F3EFE9] hover:bg-[#EAE4D8] text-[#211D1A] font-bold rounded-xl border border-[#E5DFD4] text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Continue as Guest (Instant Clear Slate)</span>
          </button>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-[#7A736B] mt-6">
          Narnia Smart Digital Closet • All rights reserved
        </p>
      </div>
    </div>
  );
};
