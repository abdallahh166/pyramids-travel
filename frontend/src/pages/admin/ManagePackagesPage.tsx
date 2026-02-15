import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import { adminPackageService } from '@/services/adminPackageService';

const ManagePackagesPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-packages', page, search, statusFilter],
    queryFn: () => adminPackageService.getAll({
      page,
      pageSize: 10,
      searchTerm: search || undefined,
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: adminPackageService.delete,
    onSuccess: () => {
      toast.success('Package deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-packages'] });
    },
    onError: () => toast.error('Failed to delete package'),
  });

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      deleteMutation.mutate(id);
    }
  };

  const packages = data?.items || [];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">Manage Packages</h2>
          <p className="text-sm text-muted-foreground">
            {data?.totalCount || 0} total packages
          </p>
        </div>
        <button onClick={() => navigate('/admin/packages/add')} className="px-5 py-2.5 bg-gradient-gold text-primary font-semibold text-sm rounded-lg hover:shadow-gold transition-all flex items-center gap-2">
          <FaPlus size={12} />
          Add New Package
        </button>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl shadow-card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search packages..."
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'active', 'inactive'] as const).map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                  statusFilter === s ? 'bg-accent/10 text-accent' : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Package</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Duration</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Featured</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="h-4 bg-muted rounded w-20 animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : packages.length > 0 ? (
                packages.filter(Boolean).map((pkg) => pkg && (
                  <tr key={pkg.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-muted rounded-lg flex-shrink-0 overflow-hidden">
                          {pkg.mainImageUrl && (
                            <img src={pkg.mainImageUrl} alt="" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground line-clamp-1">{pkg.titleEn}</p>
                          <p className="text-xs text-muted-foreground">{pkg.packageType}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-foreground">{pkg.currency} {(pkg.price ?? 0).toLocaleString()}</p>
                      {(pkg.originalPrice ?? 0) > (pkg.price ?? 0) && (
                        <p className="text-xs text-muted-foreground line-through">{pkg.currency} {(pkg.originalPrice ?? 0).toLocaleString()}</p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{pkg.durationDays ?? 0}D / {pkg.durationNights ?? 0}N</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        pkg.isFeatured ? 'bg-accent/10 text-accent' : 'bg-muted text-muted-foreground'
                      }`}>
                        {pkg.isFeatured ? 'Featured' : 'Regular'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => navigate(`/admin/packages/edit/${pkg.id}`)}
                          className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-accent transition-colors" 
                          title="Edit"
                        >
                          <FaEdit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(pkg.id)}
                          className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          title="Delete"
                        >
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-muted-foreground">No packages found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-border">
            <p className="text-sm text-muted-foreground">Page {data.page} of {data.totalPages}</p>
            <div className="flex gap-2">
              <button
                disabled={!data.hasPrevious}
                onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <button
                disabled={!data.hasNext}
                onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ManagePackagesPage;
