'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setCurrentYear(new Date().getFullYear());
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const footerLinks = {
    drivers: [
      { label: 'Find Parking', href: '/search' },
      { label: 'Near Me', href: '/search?location=Near%20Me' },
      { label: 'My Bookings', href: '/bookings' },
      { label: 'Profile Settings', href: '/profile' },
    ],
    owners: [
      { label: 'Owner Portal', href: '/owner' },
      { label: 'List Your Space', href: '/signup?type=owner' },
      { label: 'Manage Spaces', href: '/owner?tab=spaces' },
      { label: 'Revenue Analytics', href: '/owner?tab=analytics' },
    ],
    account: [
      { label: 'Sign In', href: '/login' },
      { label: 'Create Account', href: '/signup' },
      { label: 'Reset Password', href: '/forgot-password' },
    ],
    legal: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
    ],
  };

  const contactInfo = [
    { icon: MapPin, text: 'Bangalore, Karnataka, India' },
    { icon: Phone, text: '+91 80 1234 5678' },
    { icon: Mail, text: 'support@parkingfinder.com' },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-5" aria-label="Parking Space Finder Home">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-400">
                <span className="text-white font-extrabold text-base">P</span>
              </div>
              <span className="font-bold text-lg text-white">Parking Finder</span>
            </Link>
            <p className="text-gray-400 text-sm max-w-xs leading-relaxed">
              Find, reserve, and manage parking spaces effortlessly.
              Smart parking solutions for modern cities.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Drivers</h3>
            <ul className="space-y-3 text-sm" role="list">
              {footerLinks.drivers.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Space Owners</h3>
            <ul className="space-y-3 text-sm" role="list">
              {footerLinks.owners.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Account</h3>
            <ul className="space-y-3 text-sm" role="list">
              {footerLinks.account.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-gray-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm" role="list">
              {contactInfo.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <item.icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <span className="text-gray-400">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              © {currentYear} Parking Space Finder. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              {footerLinks.legal.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
