import Link from 'next/link';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';

export default function PrivacyPage() {
  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
          <p className="text-sm text-gray-500">Last updated: December 2026</p>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-gray-900">1. Information We Collect</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              We store your account contact details, vehicle registration numbers, and booking
              records to issue QR passes and manage reservations.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-gray-900">2. Location Access</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Browser geolocation is requested only to calculate distances to nearby parking spots
              and center the search map. You may deny location access and search by area manually.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-gray-900">3. Data Storage</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Application records are stored in the local database and browser storage for session
              continuity. You can remove saved vehicles and payment methods anytime in your profile.
            </p>
          </section>

          <div className="pt-4">
            <Link href="/search">
              <Button>Back to Parking Search</Button>
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
