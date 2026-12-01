import Link from 'next/link';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/Button';

export default function TermsPage() {
  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
          <p className="text-sm text-gray-500">Last updated: December 2026</p>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-gray-900">1. Reservations &amp; Entry</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Reservations guarantee a parking bay for the selected vehicle type and time window.
              Present your booking QR pass at the facility entrance for verification.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-gray-900">2. Pricing &amp; Cancellations</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Bookings are billed by duration at the listed hourly rate, capped at the daily rate
              for stays of 8 hours or more. Cancellations made at least 1 hour before the scheduled
              start time qualify for a full refund to your Parking Finder wallet.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-gray-900">3. Space Owners</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Space owners must maintain accurate slot counts, operating hours, and safe access for
              reserved vehicles.
            </p>
          </section>

          <div className="pt-4">
            <Link href="/search">
              <Button>Find Parking</Button>
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
