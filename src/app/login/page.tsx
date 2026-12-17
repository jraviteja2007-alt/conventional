'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Shield, User, Sparkles, ArrowRight, Lock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SiteSettings } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((s) => setSettings(s))
      .catch(() => {});
  }, []);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid email or password');
        return;
      }

      if (['ADMIN', 'MANAGER', 'STAFF'].includes(data.user.role)) {
        sessionStorage.setItem('cvr_admin_auth', JSON.stringify(data.user));
        router.push('/admin');
      } else {
        sessionStorage.setItem('akheel_customer_auth', JSON.stringify(data.user));
        router.push(`/my-bookings?lookup=${encodeURIComponent(data.user.email)}`);
      }
    } catch {
      setError('Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="min-h-screen bg-[#FDF2F4] text-[#142347] flex flex-col justify-between">
      <Navbar settings={settings || undefined} />

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white/95 border border-[#E2A8B2] rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F4C4CB] to-[#DF97A2] flex items-center justify-center mx-auto shadow-lg text-[#142347]">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-[#142347]">
              {settings?.name || 'AKHEEL EVENTS'} Portal Login
            </h1>
            <p className="text-xs text-[#625565]">
              Sign in as a Customer to manage bookings &amp; quotations, or as Staff/Admin to open the Management Console
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
              >
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                autoComplete="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-4 py-2.5 text-sm text-[#142347] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#364468] uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                name="password"
                autoComplete="current-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-4 py-2.5 text-sm text-[#142347] focus:outline-none"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-500/40 text-rose-800 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#F4C4CB] to-[#DF97A2] hover:from-[#FCE0E4] hover:to-[#EAA8B2] text-[#142347] font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all"
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Access */}
          <div className="pt-4 border-t border-[#E8BFC6] space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#A64857] uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Quick Portal Access</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => performLogin('customer@cvrconvention.com', 'customer123')}
                className="p-2.5 rounded-xl bg-[#FDF2F4] hover:bg-[#F9DDE2] border border-[#E8BFC6] text-xs text-[#233359] flex items-center justify-center gap-1.5 transition-all"
              >
                <User className="w-3.5 h-3.5 text-[#9E4554]" />
                <span>Customer Portal</span>
              </button>
              <button
                type="button"
                onClick={() => performLogin('admin@akheelevents.com', 'admin123')}
                className="p-2.5 rounded-xl bg-[#FDF2F4] hover:bg-[#F9DDE2] border border-[#E8BFC6] text-xs text-[#233359] flex items-center justify-center gap-1.5 transition-all"
              >
                <Shield className="w-3.5 h-3.5 text-emerald-700" />
                <span>Admin Console</span>
              </button>
            </div>
            <div className="text-center pt-1">
              <Link
                href="/my-bookings"
                className="text-xs text-[#9E4554] hover:text-[#8E3545] underline"
              >
                Or lookup bookings &amp; quotations by Phone / Email without signing in →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer settings={settings || undefined} />
    </div>
  );
}
