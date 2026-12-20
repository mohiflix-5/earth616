import React, { useState } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { auth, isAuthorizedAdminUser } from '../firebase';
import { BrandLogo } from './BrandLogo';

interface AdminLoginScreenProps {
  onSuccess: () => void;
  onGoHome: () => void;
  initialError?: string | null;
}

export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  onSuccess,
  onGoHome,
  initialError = null,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('ভুল ইমেইল অথবা পাসওয়ার্ড।');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      if (!isAuthorizedAdminUser(credential.user)) {
        await signOut(auth);
        setError('ভুল ইমেইল অথবা পাসওয়ার্ড।');
        setSubmitting(false);
        return;
      }
      setPassword('');
      onSuccess();
    } catch {
      setError('ভুল ইমেইল অথবা পাসওয়ার্ড।');
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16 bg-[#F8F9FA]">
      <div className="w-full max-w-[440px] bg-white border border-[#E5E7EB] border-t-4 border-t-[#C81E1E] p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo size="md" />
          </div>
          <div className="pt-2 space-y-1">
            <h1 className="font-editorial text-[24px] sm:text-[26px] font-bold text-[#111827] flex items-center justify-center gap-2">
              <Lock className="w-5 h-5 text-[#C81E1E]" aria-hidden="true" />
              <span>নিউজরুম অ্যাডমিন লগইন</span>
            </h1>
            <p className="text-[13.5px] text-[#6B7280] leading-relaxed">
              সংবাদ প্রকাশ ও সাইট ব্যবস্থাপনার জন্য অনুমোদিত ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন।
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="block text-[13.5px] font-semibold text-[#111827]"
            >
              ইমেইল
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 text-[15px] text-[#111827] bg-white border border-[#D1D5DB] focus:border-[#111827] focus:outline-none"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-[13.5px] font-semibold text-[#111827]"
            >
              পাসওয়ার্ড
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="আপনার পাসওয়ার্ড লিখুন"
                className="w-full pl-3.5 pr-11 py-2.5 text-[15px] text-[#111827] bg-white border border-[#D1D5DB] focus:border-[#111827] focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                className="absolute right-0 top-0 bottom-0 w-10 inline-flex items-center justify-center text-[#6B7280] hover:text-[#111827]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-[13.5px] font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-[#C81E1E] hover:bg-[#9B1C1C] disabled:opacity-60 text-white text-[15px] font-semibold transition-colors"
          >
            {submitting ? 'যাচাই করা হচ্ছে...' : 'লগইন করুন'}
          </button>
        </form>

        <div className="pt-2 border-t border-[#E5E7EB] text-center">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4B5563] hover:text-[#111827]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>প্রচ্ছদে ফিরে যান</span>
          </button>
        </div>
      </div>
    </main>
  );
};
