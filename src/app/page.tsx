'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  MapPin,
  Zap,
  Smartphone,
  Shield,
  Clock,
  ArrowRight,
  Star,
  Brain,
  QrCode,
  Search,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { QuickSearch } from '@/components/parking/SearchForm';
import { Card } from '@/components/ui/Card';
import { Badge, AvailabilityBadge } from '@/components/ui/Badge';
import { MainLayout } from '@/components/layout/MainLayout';
import { MOCK_PARKING_SPACES } from '@/lib/mockData';

const featureColorClasses: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-600 border border-blue-100',
  purple: 'bg-purple-50 text-purple-600 border border-purple-100',
  green: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
  orange: 'bg-amber-50 text-amber-600 border border-amber-100',
  red: 'bg-rose-50 text-rose-600 border border-rose-100',
  indigo: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
};

const features = [
  {
    icon: MapPin,
    title: 'Live Interactive Maps',
    description: 'Browse nearby hubs on a split map-and-list view with real-time slot counts and distance sorting.',
    color: 'blue',
  },
  {
    icon: Brain,
    title: 'Occupancy Forecasts',
    description: 'Check predicted spot availability for your arrival hour and discover nearby peak-hour alternatives.',
    color: 'purple',
  },
  {
    icon: Zap,
    title: 'EV Charging Filters',
    description: 'Instantly filter for electric vehicle charging bays, covered decks, and 24/7 CCTV-monitored lots.',
    color: 'green',
  },
  {
    icon: Smartphone,
    title: 'Instant QR Entry',
    description: 'Reserve in under 30 seconds and download a scannable QR pass for seamless gate check-in.',
    color: 'orange',
  },
  {
    icon: Shield,
    title: 'Verified Security',
    description: 'Every partner lot is vetted for lighting, security personnel, and transparent hourly/daily caps.',
    color: 'red',
  },
  {
    icon: Clock,
    title: 'Flexible Changes',
    description: 'Modify vehicle details or arrival windows anytime, with full wallet refunds up to 1 hour before entry.',
    color: 'indigo',
  },
];

const steps = [
  {
    step: '01',
    icon: Search,
    title: 'Search & Compare',
    description: 'Pick an area or tap Near Me to compare live rates, distances, and open slots side by side.',
  },
  {
    step: '02',
    icon: CheckCircle2,
    title: 'Reserve & Pay',
    description: 'Choose your arrival window, confirm your vehicle plate, and pay via UPI, Card, or Wallet.',
  },
  {
    step: '03',
    icon: QrCode,
    title: 'Scan QR & Park',
    description: 'Navigate straight to the entrance and scan your digital QR pass for contactless entry.',
  },
];

const stats = [
  { value: '17+', label: 'Verified Hubs' },
  { value: '2,000+', label: 'Live Parking Bays' },
  { value: '₹20/hr', label: 'Starting Rate' },
  { value: '95%', label: 'On-Time Entry' },
];

const testimonials = [
  {
    name: 'Rajesh Kumar',
    role: 'Daily Commuter • Whitefield',
    content: 'The split map and live slot bars save me 20 minutes every morning. I book before leaving home and drive straight in.',
    avatar: 'RK',
  },
  {
    name: 'Priya Sharma',
    role: 'EV Owner • Koramangala',
    content: 'Filtering for EV charging and covered bays actually shows accurate spots, and the QR pass works offline at the gate.',
    avatar: 'PS',
  },
  {
    name: 'Amit Patel',
    role: 'Space Owner • Indiranagar',
    content: 'Listing our commercial basement took five minutes. Checking guests in and tracking daily revenue is effortless.',
    avatar: 'AP',
  },
];

const featuredSpaces = MOCK_PARKING_SPACES.slice(0, 3);

export default function HomePage() {
  const router = useRouter();

  return (
    <MainLayout>
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-slate-50 py-16 sm:py-24">
        <div className="absolute inset-0 bg-grid-slate opacity-50 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge
              variant="info"
              size="lg"
              dot
              pulse
              className="mb-6 shadow-2xs"
              icon={<Sparkles className="w-3.5 h-3.5" />}
            >
              Live Bangalore Slot Availability &amp; AI Forecasts
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mb-5 text-balance">
              Find Your Perfect{' '}
              <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 bg-clip-text text-transparent">
                Parking Spot
              </span>{' '}
              Instantly
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 mb-9 max-w-2xl mx-auto leading-relaxed">
              Compare verified parking hubs in real time, forecast peak-hour availability, and
              unlock contactless QR entry in seconds.
            </p>
            <QuickSearch
              onSearch={(location) => {
                router.push(`/search?location=${encodeURIComponent(location)}`);
              }}
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-12">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="text-center p-5 sm:p-6 bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/70 shadow-xs hover:shadow-md transition-all"
              >
                <div className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-blue-700 to-blue-900 bg-clip-text text-transparent mb-1 tabular-nums">
                  {stat.value}
                </div>
                <div className="text-sm text-slate-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-y border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
                Featured Locations
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Popular Parking Hubs in Bangalore
              </h2>
            </div>
            <Link href="/search">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Explore All Hubs
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredSpaces.map((space) => (
              <Link key={space.id} href={`/parking/${space.id}`} className="group block">
                <Card padding="none" hover className="overflow-hidden h-full flex flex-col border-slate-200/80">
                  <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                    <Image
                      src={space.images[0]}
                      alt={space.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <div className="absolute top-3 right-3">
                      <AvailabilityBadge percentage={space.availabilityPct} size="sm" />
                    </div>
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-900/75 text-white backdrop-blur-sm">
                        {space.area}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-1">
                        {space.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 tabular-nums flex-shrink-0">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {space.rating}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-4 line-clamp-1">{space.address}</p>
                    <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="tabular-nums">
                        <span className="text-lg font-bold text-blue-900">
                          {formatCurrency(space.hourlyRate)}
                        </span>
                        <span className="text-xs text-slate-500"> /hr</span>
                      </div>
                      <span className="text-xs font-medium text-emerald-700 tabular-nums">
                        {space.availableSlots} spots open
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
              How It Works
            </p>
            <h2 className="text-3xl font-bold text-slate-900">
              From Search to Parked in 3 Steps
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((item) => (
              <div
                key={item.step}
                className="relative bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 tracking-widest tabular-nums">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
              Built for Modern Urban Mobility
            </h2>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
              Every detail designed to remove friction from finding and managing parking
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Card key={i} padding="lg" hover className="h-full border-slate-200/80">
                <div
                  className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
                    featureColorClasses[feature.color]
                  )}
                >
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
              Trusted by Drivers &amp; Space Owners
            </h2>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
              Real feedback from daily commuters, EV drivers, and facility operators
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <Card key={i} padding="lg" className="h-full border-slate-200/80 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className="w-4 h-4 text-amber-500 fill-amber-500" />
                    ))}
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-700 to-blue-900 flex items-center justify-center text-white text-xs font-bold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{testimonial.name}</p>
                    <p className="text-xs text-slate-500">{testimonial.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Park Without the Guesswork?
          </h2>
          <p className="text-base sm:text-lg text-slate-300 mb-9 max-w-2xl mx-auto">
            Search live parking hubs right now or onboard your commercial lot to start accepting
            QR-verified bookings.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/search">
              <Button size="xl" className="w-full sm:w-auto" rightIcon={<ArrowRight className="w-5 h-5" />}>
                Find Parking Now
              </Button>
            </Link>
            <Link href="/signup?type=owner">
              <Button
                variant="outline"
                size="xl"
                className="w-full sm:w-auto bg-transparent border-slate-600 text-white hover:bg-white/10 hover:border-white"
              >
                List Your Space
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
