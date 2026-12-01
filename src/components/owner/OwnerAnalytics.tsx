'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { toDate, toLocalDateInputValue } from '@/lib/utils';
import { ParkingSpace, Booking } from '@/types';

interface OwnerAnalyticsProps {
  spaces: ParkingSpace[];
  bookings: Booking[];
}

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const formatRevenue = (value: number | string | undefined) =>
  `₹${Number(value ?? 0).toLocaleString('en-IN')}`;
const formatCount = (value: number | string | undefined) => `${Number(value ?? 0)} bookings`;
const formatOccupancy = (value: number | string | undefined) => `${Number(value ?? 0)}%`;

export function OwnerAnalytics({ spaces, bookings }: OwnerAnalyticsProps) {
  const paidBookings = bookings.filter((b) => b.status !== 'cancelled');

  const dailyRevenue = paidBookings.reduce((acc, booking) => {
    const date = toLocalDateInputValue(booking.createdAt);
    acc[date] = (acc[date] || 0) + booking.totalPrice;
    return acc;
  }, {} as Record<string, number>);

  const revenueData = Object.entries(dailyRevenue)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30)
    .map(([date, revenue]) => ({ date, revenue }));

  const vehicleDistribution = paidBookings.reduce((acc, booking) => {
    acc[booking.vehicleType] = (acc[booking.vehicleType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const vehicleData = Object.entries(vehicleDistribution).map(([type, count]) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: count,
    count,
  }));

  const occupancyData = spaces.map((space) => ({
    name: space.name.length > 15 ? `${space.name.slice(0, 15)}...` : space.name,
    occupancy: 100 - space.availabilityPct,
    availability: space.availabilityPct,
    totalSlots: space.totalSlots,
  }));

  const monthlyRevenue = paidBookings.reduce((acc, booking) => {
    const month = toDate(booking.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
    acc[month] = (acc[month] || 0) + booking.totalPrice;
    return acc;
  }, {} as Record<string, number>);

  const monthlyData = Object.entries(monthlyRevenue).map(([month, revenue]) => ({
    month,
    revenue,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
        <p className="text-gray-500 mt-1">Track your parking business performance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnalyticsCard title="Revenue Trend (Last 30 Days)">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData.length > 0 ? revenueData : [{ date: 'No Data', revenue: 0 }]}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} tick={{ fill: '#6b7280' }} />
              <YAxis
                stroke="#9ca3af"
                fontSize={12}
                tick={{ fill: '#6b7280' }}
                tickFormatter={(v) => formatRevenue(v)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value) => formatRevenue(value as number)}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </AnalyticsCard>

        <AnalyticsCard title="Monthly Revenue">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData.length > 0 ? monthlyData : [{ month: 'No Data', revenue: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} tick={{ fill: '#6b7280' }} />
              <YAxis
                stroke="#9ca3af"
                fontSize={12}
                tick={{ fill: '#6b7280' }}
                tickFormatter={(v) => formatRevenue(v)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value) => formatRevenue(value as number)}
              />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </AnalyticsCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnalyticsCard title="Bookings by Vehicle Type">
          {vehicleData.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center text-gray-500 text-sm">
              No active or completed bookings yet
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={vehicleData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                    labelLine={false}
                  >
                    {vehicleData.map((item, index) => (
                      <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                    formatter={(value) => formatCount(value as number)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {vehicleData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2 text-sm">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span>
                      {item.name}: {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </AnalyticsCard>

        <AnalyticsCard title="Space Occupancy Rate">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={
                occupancyData.length > 0
                  ? occupancyData
                  : [{ name: 'No Spaces', occupancy: 0, availability: 0, totalSlots: 0 }]
              }
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tick={{ fill: '#6b7280' }} />
              <YAxis stroke="#9ca3af" fontSize={12} tick={{ fill: '#6b7280' }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value) => formatOccupancy(value as number)}
              />
              <Bar dataKey="occupancy" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
            {occupancyData.map((space) => (
              <div key={space.name} className="flex items-center justify-between text-sm">
                <span className="text-gray-600 truncate pr-2">{space.name}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-600 rounded-full"
                      style={{ width: `${space.occupancy}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-500">
                    {space.occupancy.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </AnalyticsCard>
      </div>

      <AnalyticsCard title="Key Metrics Summary">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricItem label="Total Spaces" value={spaces.length} icon="🅿️" />
          <MetricItem
            label="Total Slots"
            value={spaces.reduce((sum, s) => sum + s.totalSlots, 0)}
            icon="🚗"
          />
          <MetricItem
            label="Avg. Occupancy"
            value={`${
              occupancyData.length > 0
                ? (
                    occupancyData.reduce((sum, s) => sum + s.occupancy, 0) / occupancyData.length
                  ).toFixed(1)
                : 0
            }%`}
            icon="📊"
          />
          <MetricItem label="Total Bookings" value={bookings.length} icon="📋" />
        </div>
      </AnalyticsCard>
    </div>
  );
}

function AnalyticsCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>
      {children}
    </div>
  );
}

function MetricItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: string;
}) {
  return (
    <div className="p-4 rounded-xl border border-gray-100">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl">{icon}</span>
        <p className="text-sm font-medium text-gray-500">{label}</p>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
