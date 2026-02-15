import { useQuery } from '@tanstack/react-query';
import { FaBoxes, FaEnvelope, FaBell, FaEye, FaCheckCircle, FaClock } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { dashboardService } from '@/services/dashboardService';
import { adminPackageService } from '@/services/adminPackageService';
import AdminLayout from '@/components/admin/AdminLayout';

const statCards = [
  { key: 'activePackages', label: 'Active Packages', icon: FaBoxes, color: 'text-accent' },
  { key: 'totalInquiries', label: 'Total Inquiries', icon: FaEnvelope, color: 'text-ocean' },
  { key: 'newInquiries', label: 'New Inquiries', icon: FaBell, color: 'text-sunset' },
  { key: 'totalViews', label: 'Total Views', icon: FaEye, color: 'text-success' },
] as const;

const DashboardPage = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardService.getStats,
  });

  const { data: allPackages } = useQuery({
    queryKey: ['dashboard-packages'],
    queryFn: () => adminPackageService.getAll({ page: 1, pageSize: 50 }),
  });

  // Get top 5 most viewed packages
  const topPackages = (allPackages?.items || [])
    .filter(pkg => (pkg.mainImageUrl ?? pkg.imageUrl))
    .slice(0, 5);

  return (
    <AdminLayout>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => (
          <div key={card.key} className="bg-card rounded-xl shadow-card p-6">
            <div className="flex items-center justify-between mb-3">
              <card.icon className={card.color} size={24} />
              {card.key === 'newInquiries' && stats?.newInquiries ? (
                <span className="px-2 py-0.5 bg-sunset/20 text-sunset text-xs font-bold rounded-full">
                  {stats.newInquiries} new
                </span>
              ) : null}
            </div>
            {isLoading ? (
              <div className="h-8 bg-muted rounded w-20 animate-pulse" />
            ) : (
              <p className="text-3xl font-bold text-foreground">
                {stats?.[card.key]?.toLocaleString() || 0}
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Recent Inquiries - Large */}
        <div className="lg:col-span-2 bg-card rounded-xl shadow-card">
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-lg font-display font-bold text-foreground">Recent Inquiries</h2>
            <Link to="/admin/inquiries" className="text-sm text-accent hover:underline">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Package</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <td key={j} className="px-6 py-4"><div className="h-4 bg-muted rounded w-24 animate-pulse" /></td>
                      ))}
                    </tr>
                  ))
                ) : stats?.recentInquiries?.length ? (
                  stats.recentInquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-secondary/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-foreground font-medium">{inq.fullName}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{inq.email}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{inq.packageTitle || '—'}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{new Date(inq.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={inq.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground">No inquiries yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Stats Sidebar */}
        <div className="space-y-4">
          <div className="bg-card rounded-xl shadow-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <FaCheckCircle className="text-success" size={20} />
              <h3 className="font-semibold text-foreground">System Health</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Packages</span>
                <span className="font-semibold text-foreground">{stats?.activePackages ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total Inquiries</span>
                <span className="font-semibold text-foreground">{stats?.totalInquiries ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Page Views</span>
                <span className="font-semibold text-foreground">{(stats?.totalViews ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border">
                <span className="text-muted-foreground">Avg Views/Pkg</span>
                <span className="font-semibold text-accent">
                  {stats?.activePackages ? ((stats.totalViews ?? 0) / stats.activePackages).toFixed(0) : 0}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <FaClock className="text-accent" size={20} />
              <h3 className="font-semibold text-foreground">Inquiry Status</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">New</span>
                <span className="px-2 py-0.5 bg-ocean/10 text-ocean text-xs font-bold rounded">{stats?.newInquiries ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Pending Response</span>
                <span className="px-2 py-0.5 bg-sunset/10 text-sunset text-xs font-bold rounded">
                  {(stats?.totalInquiries ?? 0) - (stats?.newInquiries ?? 0) > 0 ? (stats?.totalInquiries ?? 0) - (stats?.newInquiries ?? 0) : 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Packages */}
      {topPackages.length > 0 && (
        <div className="bg-card rounded-xl shadow-card p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-display font-bold text-foreground">Featured Packages</h2>
            <Link to="/admin/packages" className="text-sm text-accent hover:underline">Manage</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {topPackages.map((pkg) => (
              <div key={pkg.id} className="bg-secondary rounded-lg overflow-hidden hover:shadow-card transition-all group cursor-pointer">
                <div className="relative h-32 overflow-hidden bg-muted">
                  <img 
                    src={pkg.mainImageUrl || ''} 
                    alt={pkg.titleEn} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-foreground line-clamp-2">{pkg.titleEn}</p>
                  <p className="text-xs text-muted-foreground mt-1">{pkg.durationDays}D / {pkg.durationNights}N</p>
                  <p className="text-sm font-bold text-accent mt-2">{pkg.currency} {pkg.price.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/packages"
          className="flex items-center gap-3 bg-card rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all group"
        >
          <FaBoxes className="text-accent" size={20} />
          <div>
            <p className="font-semibold text-foreground group-hover:text-accent transition-colors text-sm">Manage Packages</p>
            <p className="text-xs text-muted-foreground">Add or edit packages</p>
          </div>
        </Link>
        <Link
          to="/admin/inquiries"
          className="flex items-center gap-3 bg-card rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all group"
        >
          <FaEnvelope className="text-ocean" size={20} />
          <div>
            <p className="font-semibold text-foreground group-hover:text-accent transition-colors text-sm">View Inquiries</p>
            <p className="text-xs text-muted-foreground">Respond to customers</p>
          </div>
        </Link>
        <Link
          to="/admin/destinations"
          className="flex items-center gap-3 bg-card rounded-xl shadow-card p-6 hover:shadow-card-hover transition-all group"
        >
          <FaEye className="text-success" size={20} />
          <div>
            <p className="font-semibold text-foreground group-hover:text-accent transition-colors text-sm">Destinations</p>
            <p className="text-xs text-muted-foreground">Manage locations</p>
          </div>
        </Link>
        <Link
          to="/admin/dashboard"
          className="flex items-center gap-3 bg-gradient-gold/10 rounded-xl border border-accent/20 shadow-card p-6 hover:shadow-card-hover transition-all group"
        >
          <div className="w-5 h-5 rounded-full bg-accent opacity-60 group-hover:opacity-100 transition-opacity" />
          <div>
            <p className="font-semibold text-foreground group-hover:text-accent transition-colors text-sm">Dashboard</p>
            <p className="text-xs text-muted-foreground">View all stats</p>
          </div>
        </Link>
      </div>
    </AdminLayout>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    New: 'bg-ocean/10 text-ocean',
    InProgress: 'bg-accent/10 text-accent',
    Responded: 'bg-success/10 text-success',
    Closed: 'bg-muted text-muted-foreground',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${styles[status] || styles.New}`}>
      {status}
    </span>
  );
};

export default DashboardPage;
