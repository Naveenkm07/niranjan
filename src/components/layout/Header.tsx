'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  MapPin,
  History,
  BarChart3,
  Building2,
  Compass,
  Wallet,
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/lib/store';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, userType, logout, walletBalance } = useAppStore();

  const navItems: NavItem[] = [
    { href: '/', label: 'Home', icon: Compass, exact: true },
    { href: '/search', label: 'Find Parking', icon: MapPin, exact: false },
    { href: '/bookings', label: 'My Bookings', icon: History, exact: false },
  ];

  const ownerNavItems: NavItem[] = [
    { href: '/owner', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { href: '/owner?tab=spaces', label: 'My Spaces', icon: Building2, exact: false },
    { href: '/owner?tab=bookings', label: 'Bookings', icon: History, exact: false },
    { href: '/owner?tab=analytics', label: 'Analytics', icon: BarChart3, exact: false },
  ];

  const isActive = (href: string, exact = false) => {
    const cleanHref = href.split('?')[0];
    if (exact) return pathname === cleanHref;
    return pathname.startsWith(cleanHref);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-7">
            <Link href="/" className="flex items-center gap-2.5 group" aria-label="Parking Space Finder Home">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-blue-600 shadow-sm shadow-blue-900/20 group-hover:scale-105 transition-transform">
                <span className="text-white font-extrabold text-base tracking-tight">P</span>
              </div>
              <div className="hidden sm:flex flex-col leading-none">
                <span className="font-bold text-base text-slate-900 tracking-tight">
                  Parking Finder
                </span>
                <span className="text-[10px] font-medium text-slate-400 tracking-wider uppercase mt-0.5">
                  Smart Mobility
                </span>
              </div>
            </Link>

            <div className="hidden md:flex md:items-center md:gap-1">
              {(userType === 'owner' ? ownerNavItems : navItems).map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all',
                      active
                        ? 'bg-blue-50 text-blue-700 shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900'
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    <item.icon className="w-4 h-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="hidden sm:flex sm:items-center sm:gap-2.5">
                {userType === 'owner' ? (
                  <Link
                    href="/search"
                    className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    Browse Map
                  </Link>
                ) : (
                  <Link
                    href="/profile"
                    className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold tabular-nums hover:bg-emerald-100/70 transition-colors"
                    title="Wallet Balance"
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    {formatCurrency(walletBalance)}
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/70 hover:bg-slate-100/80 transition-colors"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-900 to-blue-600 text-white text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left leading-tight">
                    <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                    <p className="text-[11px] text-slate-500 capitalize">{userType}</p>
                  </div>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<LogOut className="w-3.5 h-3.5" />}
                  onClick={logout}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex sm:items-center sm:gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Get Started</Button>
                </Link>
              </div>
            )}

            <button
              type="button"
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden py-4 border-t border-slate-100 animate-in slide-in-from-top-2">
            <div className="flex flex-col gap-1.5">
              {(userType === 'owner' ? ownerNavItems : navItems).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium',
                    isActive(item.href, item.exact)
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="w-4 h-4" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <User className="w-4 h-4" aria-hidden="true" />
                    Profile &amp; Wallet ({formatCurrency(walletBalance)})
                  </Link>
                  <div className="px-3.5 py-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{userType}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<LogOut className="w-3.5 h-3.5" />}
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                    >
                      Logout
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" fullWidth>
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                    <Button fullWidth>Get Started</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
