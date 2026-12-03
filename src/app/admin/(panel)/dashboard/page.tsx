"use client";

import Link from "next/link";
import { BarChart, HBarChart, LineChart } from "@/components/charts";
import { BookIcon, CashIcon, CheckIcon, ClockIcon, PackageIcon, StarIcon, TicketIcon, UsersIcon } from "@/components/icons";
import { Badge, Card, ErrorState, PageHeader, PageLoader, StatCard, TableWrap } from "@/components/ui";
import { useAsync } from "@/lib/hooks";
import { dashboardService } from "@/lib/services/dashboard";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function DashboardPage() {
  const { data, error, loading, reload } = useAsync(() => dashboardService.stats(), []);

  if (loading && !data) return <PageLoader label="Loading dashboard..." />;
  if (error || !data) return <ErrorState message={error ?? "Could not load dashboard."} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Dashboard" description="Overview of bookings, revenue and content." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Packages" value={String(data.totalPackages)} icon={<PackageIcon />} tone="brand" />
        <StatCard label="Total Bookings" value={String(data.totalBookings)} icon={<TicketIcon />} tone="blue" />
        <StatCard label="Pending Bookings" value={String(data.pendingBookings)} icon={<ClockIcon />} tone="amber" hint="Need your attention" />
        <StatCard label="Completed Bookings" value={String(data.completedBookings)} icon={<CheckIcon />} tone="emerald" />
        <StatCard label="Total Revenue" value={formatCurrency(data.totalRevenue)} icon={<CashIcon />} tone="violet" hint="Payments received" />
        <StatCard label="Customers" value={String(data.customerCount)} icon={<UsersIcon />} tone="rose" />
        <StatCard label="Reviews" value={String(data.totalReviews)} icon={<StarIcon />} tone="amber" hint={`${data.pendingReviews} awaiting approval`} />
        <StatCard label="Monthly Report" value={String(data.monthlyBookings.at(-1)?.bookings ?? 0)} icon={<BookIcon />} tone="brand" hint="Bookings this year, latest month" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Monthly Bookings">
          <BarChart data={data.monthlyBookings.map((m) => ({ label: m.month, value: m.bookings }))} />
        </Card>
        <Card title="Revenue (PKR)">
          <LineChart data={data.monthlyRevenue.map((m) => ({ label: m.month, value: m.revenue }))} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Popular Destinations">
          <HBarChart data={data.popularDestinations.map((d) => ({ label: d.destination, value: d.bookings }))} />
        </Card>
        <Card
          title="Recent Bookings"
          className="lg:col-span-2"
          actions={
            <Link href="/admin/bookings" className="text-sm font-medium text-brand-700 hover:underline">
              View all
            </Link>
          }
        >
          <TableWrap>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="th">Ref</th>
                  <th className="th">Customer</th>
                  <th className="th">Package</th>
                  <th className="th">Date</th>
                  <th className="th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="td font-medium">
                      <Link href={`/admin/bookings/${b.id}`} className="text-brand-700 hover:underline">
                        {b.reference}
                      </Link>
                    </td>
                    <td className="td">{b.fullName}</td>
                    <td className="td max-w-[200px] truncate">{b.packageName}</td>
                    <td className="td">{formatDate(b.createdAt)}</td>
                    <td className="td">
                      <Badge value={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </Card>
      </div>
    </>
  );
}
