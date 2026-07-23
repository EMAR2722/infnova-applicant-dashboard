'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { Logo } from './logo';
import {
  LayoutDashboard, Users, LogOut, Menu, X, Clock, FileText, Star, Settings, ShieldAlert
} from 'lucide-react';
import Link from 'next/link';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { isAuthenticated, isLoading, logout, user, expiresAt } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  // Session Expired Event Listener
  useEffect(() => {
    const handleExpired = () => {
      setShowSessionModal(true);
    };
    window.addEventListener('auth:session-expired', handleExpired);
    return () => window.removeEventListener('auth:session-expired', handleExpired);
  }, []);

  // Countdown timer for 1-hour session token
  useEffect(() => {
    if (!expiresAt) return;

    const updateRemaining = () => {
      const remainingMs = expiresAt - Date.now();
      const secs = Math.max(0, Math.floor(remainingMs / 1000));
      setRemainingSeconds(secs);

      if (secs <= 0) {
        setShowSessionModal(true);
      }
    };

    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const formatCountdown = (totalSecs: number | null) => {
    if (totalSecs === null) return '--:--';
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          <p className="text-sm font-medium text-gray-600">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !showSessionModal) {
    return null;
  }

  const navItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, color: 'text-orange-600' },
    { href: '/applicants', label: 'All Applicants', icon: Users, color: 'text-sky-600' },
    { href: '/review-queue', label: 'Review Queue', icon: FileText, color: 'text-amber-600' },
    { href: '/shortlisted', label: 'Shortlisted', icon: Star, color: 'text-purple-600' },
    { href: '/settings', label: 'Settings', icon: Settings, color: 'text-slate-600' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-700"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Logo className="w-24 h-auto" />
          <div className="w-10" />
        </div>
      </div>

      {/* Sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 lg:hidden backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar with Stylish Light Color Palette */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 bg-[#F1F5F9] text-slate-800 z-50 transform transition-transform lg:translate-x-0 border-r border-slate-200 shadow-sm ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo Header */}
          <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-white">
            <Logo className="w-32 h-auto" />
            <span className="px-2.5 py-1 bg-orange-100 text-orange-700 border border-orange-200 text-[11px] font-bold rounded-full">
              ADMIN
            </span>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20 font-bold'
                      : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : item.color}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User info & logout footer */}
          <div className="p-4 border-t border-slate-200 bg-white space-y-3">
            <div className="px-3.5 py-2.5 bg-slate-100/80 rounded-xl border border-slate-200">
              <p className="text-xs font-bold text-slate-900 truncate">{user?.fullName || 'Administrator'}</p>
              <p className="text-[11px] text-slate-500 truncate">{user?.email || 'admin@infnova.tech'}</p>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-slate-700 hover:bg-rose-50 hover:text-rose-600 transition-all text-xs font-bold"
            >
              <LogOut className="w-4 h-4 text-rose-500" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Close button for mobile */}
      {sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(false)}
          className="fixed top-4 right-4 z-50 p-2 bg-white text-gray-700 rounded-lg shadow-lg lg:hidden"
        >
          <X className="w-6 h-6" />
        </button>
      )}

      {/* Main content */}
      <main className="lg:ml-64 pt-16 lg:pt-0 bg-[#F8FAFC] min-h-screen">
        {/* Header */}
        <header className={`bg-white border-b border-gray-200 px-4 lg:px-8 py-4 flex items-center justify-between sticky top-0 z-40 shadow-sm transition-all duration-300 ${scrolled ? 'backdrop-blur-md bg-white/90' : ''}`}>
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900">Applicant Desk</h1>
          </div>
          <div className="flex items-center gap-3">
            {/* Session Expiry Countdown Timer */}
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-orange-50 border border-orange-200 text-orange-800 rounded-lg text-xs font-semibold"
              title="Time remaining before your 1-hour session token expires."
            >
              <Clock className="w-3.5 h-3.5 text-orange-600 animate-pulse" />
              <span>Token Expires: {formatCountdown(remainingSeconds)}</span>
            </div>

            <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-semibold text-sm">
                {user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'AD'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-gray-900">{user?.fullName || 'Admin'}</p>
                <p className="text-xs text-gray-500">{user?.email || 'admin@infnova.tech'}</p>
              </div>
            </div>
          </div>
        </header>
        <div className="p-4 lg:p-8">{children}</div>
      </main>

      {/* Session Expired Modal */}
      {showSessionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-gray-100 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-amber-100 text-orange-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-gray-900">Session Expired</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Your bearer token has expired after 1 hour of security time. Please sign in again with your admin credentials to continue.
              </p>
            </div>
            <button
              onClick={() => {
                setShowSessionModal(false);
                logout();
                router.push('/login?expired=true');
              }}
              className="w-full py-3 px-4 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition-colors text-sm shadow-sm"
            >
              Sign In Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
