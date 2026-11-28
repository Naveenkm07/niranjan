'use client';

import Link from 'next/link';
import { Car, MapPin, Zap, Smartphone, Shield, Clock, ArrowRight, CheckCircle, Users, MapPin as MapPinIcon, Star, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { QuickSearch } from '@/components/parking/SearchForm';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { MainLayout } from '@/components/layout/MainLayout';

const features = [
  {
    icon: MapPin,
    title: 'Interactive Maps',
    description: 'View parking spaces on live maps with real-time availability and navigation',
    color: 'blue',
  },
  {
    icon: Brain,
    title: 'AI Predictions',
    description: 'Machine learning powered availability forecasts for smarter parking decisions',
    color: 'purple',
  },
  {
    icon: Zap,
    title: 'EV Charging',
    description: 'Find parking spots with electric vehicle charging stations easily',
    color: 'green',
  },
  {
    icon: Smartphone,
    title: 'Easy Booking',
    description: 'Reserve your spot in seconds with QR code confirmation and digital payments',
    color: 'orange',
  },
  {
    icon: Shield,
    title: 'Secure Parking',
    description: '24/7 security monitored parking spaces with CCTV and guard patrol',
    color: 'red',
  },
  {
    icon: Clock,
    title: '24/7 Access',
    description: 'Round the clock parking availability for your convenience',
    color: 'indigo',
  },
];

const stats = [
  { value: '15,000+', label: 'Parking Spaces' },
  { value: '50,000+', label: 'Happy Users' },
  { value: '500+', label: 'Locations' },
  { value: '95%', label: 'Satisfaction' },
];

const testimonials = [
  {
    name: 'Rajesh Kumar',
    role: 'Daily Commuter',
    content: 'Parking Finder has completely changed my daily commute. I now book my spot in advance and never worry about finding parking.',
    avatar: 'RK',
  },
  {
    name: 'Priya Sharma',
    role: 'EV Owner',
    content: 'The EV charging filter is a game changer! I can easily find parking with charging stations near my office.',
    avatar: 'PS',
  },
  {
    name: 'Amit Patel',
    role: 'Business Owner',
    content: 'Listing my unused parking space was incredibly easy. The owner dashboard helps me manage bookings and track revenue effortlessly.',
    avatar: 'AP',
  },
];

export default function HomePage() {
  return (
    <MainLayout>
      <section className="relative overflow-hidden py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="info" size="lg" className="mb-6" icon={<Zap className="w-4 h-4" />}>
              New: AI-Powered Availability Predictions
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight mb-6">
              Find Your Perfect{' '}
              <span className="bg-gradient-to-r from-blue-600 to-blue-900 bg-clip-text text-transparent">
                Parking Spot
              </span>
              Instantly
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Search, compare, and reserve parking spaces in real-time. 
              Smart predictions help you plan better and avoid the hassle.
            </p>
            <QuickSearch
              onSearch={(location) => {
                window.location.href = `/search?location=${encodeURIComponent(location)}`;
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            {stats.map((stat, i) => (
              <div key={i} className="text-center p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-shadow">
                <div className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 to-blue-900 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Parking Finder?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Smart features that make parking effortless for everyone
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Card key={i} padding="lg" hover className="h-full">
                <div className={cn(
                  'w-14 h-14 rounded-xl flex items-center justify-center mb-4',
                  `bg-${feature.color}-100 text-${feature.color}-600`
                )}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Trusted by Thousands
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              See what our users have to say about their experience
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <Card key={i} padding="lg" hover className="h-full">
                <div className="flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-amber-500" />
                  <Star className="w-5 h-5 text-amber-500" />
                  <Star className="w-5 h-5 text-amber-500" />
                  <Star className="w-5 h-5 text-amber-500" />
                  <Star className="w-5 h-5 text-amber-500" />
                </div>
                <p className="text-gray-600 mb-6 italic">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center text-white font-bold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to Find Your Spot?
          </h2>
          <p className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto">
            Join thousands of drivers who have made parking stress-free. 
            Start searching now or list your own parking space.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/search">
              <Button size="xl" className="w-full sm:w-auto" rightIcon={<ArrowRight className="w-5 h-5" />}>
                Find Parking Now
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline" size="xl" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
                List Your Space
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}