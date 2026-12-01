'use client';

import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Header } from './Header';
import { Footer } from './Footer';
import { ToasterComponent } from '@/components/ui/Toast';

interface MainLayoutProps {
  children: ReactNode;
  showHeader?: boolean;
  showFooter?: boolean;
}

export function MainLayout({
  children,
  showHeader = true,
  showFooter = true,
}: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {showHeader && <Header />}
      <main className="flex-1" id="main-content">
        {children}
      </main>
      {showFooter && <Footer />}
      <ToasterComponent />
    </div>
  );
}

interface PageLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
  showHeader?: boolean;
  showFooter?: boolean;
}

export function PageLayout({
  children,
  title,
  description,
  className,
  showHeader = true,
  showFooter = true,
}: PageLayoutProps) {
  return (
    <MainLayout showHeader={showHeader} showFooter={showFooter}>
      <div className={cn('mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8', className)}>
        {(title || description) && (
          <div className="mb-8">
            {title && (
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
                {title}
              </h1>
            )}
            {description && (
              <p className="mt-2 text-lg text-gray-600 max-w-2xl">{description}</p>
            )}
          </div>
        )}
        {children}
      </div>
    </MainLayout>
  );
}

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export function AuthLayout({ children, title, description }: AuthLayoutProps) {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setYear(new Date().getFullYear());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2 mb-6" aria-label="Parking Space Finder Home">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-blue-600">
              <span className="text-white font-bold text-2xl">🅿️</span>
            </div>
          </Link>
          {title && (
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          )}
          {description && (
            <p className="mt-2 text-gray-600">{description}</p>
          )}
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          {children}
        </div>
        <p className="mt-6 text-center text-sm text-gray-500">
          © {year} Parking Space Finder
        </p>
      </div>
      <ToasterComponent />
    </div>
  );
}