'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, User, LogOut, LayoutDashboard, Car, MapPin, History, Settings, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/lib/store';

export function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, userType, logout, setCurrentPage } = useAppStore();

  interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

  const navItems: NavItem[] = [
    { href: '/', label: 'Home', icon: Car, exact: true },
    { href: '/search', label: 'Find Parking', icon: MapPin, exact: false },
    { href: '/bookings', label: 'My Bookings', icon: History, exact: false },
  ];

  const ownerNavItems: NavItem[] = [
    { href: '/owner', label: 'Dashboard', icon: LayoutDashboard, exact: false },
    { href: '/owner/spaces', label: 'My Spaces', icon: Building2, exact: false },
    { href: '/owner/bookings', label: 'Bookings', icon: History, exact: false },
    { href: '/owner/analytics', label: 'Analytics', icon: Settings, exact: false },
  ];

  const isActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2" aria-label="Parking Space Finder Home">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-blue-600">
                <span className="text-white font-bold text-lg">🅿️</span>
              </div>
              <span className="hidden font-bold text-xl text-gray-900 sm:block">
                Parking Finder
              </span>
            </Link>

            <div className="hidden md:flex md:gap-1">
              {(userType === 'owner' ? ownerNavItems : navItems).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                    isActive(item.href, item.exact)
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                  aria-current={isActive(item.href, item.exact) ? 'page' : undefined}
                >
                  <item.icon className="w-4 h-4" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <div className="hidden sm:flex sm:items-center sm:gap-3">
                {userType === 'owner' && (
                  <Link
                    href="/owner"
                    className={cn(
                      'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                      isActive('/owner')
                        ? 'bg-blue-900 text-white'
                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    )}
                  >
                    Owner Dashboard
                  </Link>
                )}
                <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-gray-50">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-900 to-blue-600 text-white font-medium">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{userType}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<LogOut className="w-4 h-4" />}
                  onClick={logout}
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex sm:items-center sm:gap-3">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </div>
            )}

            <button
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden py-4 border-t border-gray-100 animate-in slide-in-from-top-2">
            <div className="flex flex-col gap-2">
              {(userType === 'owner' ? ownerNavItems : navItems).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium',
                    isActive(item.href, item.exact)
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="w-5 h-5" aria-hidden="true" />
                  {item.label}
                </Link>
              ))}
              {user ? (
                <>
                  <div className="px-4 py-3 border-t border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{userType}</p>
                  </div>
                  <Button
                    variant="outline"
                    fullWidth
                    leftIcon={<LogOut className="w-4 h-4" />}
                    onClick={() => { logout(); setMobileMenuOpen(false); }}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" fullWidth>Login</Button>
                  </Link>
                  <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                    <Button fullWidth>Sign Up</Button>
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