import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FaSearch, FaTrash, FaEye } from 'react-icons/fa';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import { adminInquiryService } from '@/services/adminInquiryService';
import type { Inquiry } from '@/types/inquiry.types';

const statusOptions = ['All', 'New', 'InProgress', 'Responded', 'Closed'] as const;

const ManageInquiriesPage = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-inquiries', page, search, statusFilter],
    queryFn: () => adminInquiryService.getAll({
      page,
      pageSize: 10,
      searchTerm: search || undefined,
      status: statusFilter !== 'All' ? statusFilter : undefined,
    }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, priority, adminNotes, assignedToUserId }: { id: number; status?: string; priority?: string; adminNotes?: string; assignedToUserId?: number | null }) => {
      if (status) await adminInquiryService.updateStatus(id, status);
      if (priority) await adminInquiryService.updatePriority(id, priority);
      if (assignedToUserId !== undefined) await adminInquiryService.assignInquiry(id, assignedToUserId);
      if (adminNotes !== undefined) await adminInquiryService.addNotes(id, adminNotes);
      return adminInquiryService.getById(id);
    },
    onSuccess: () => {
      toast.success('Inquiry updated');
      queryClient.invalidateQueries({ queryKey: ['admin-inquiries'] });
      setSelectedInquiry(null);
    },
    onError: () => toast.error('Failed to update'),
  });

  const deleteMutation = useMutation({
    mutationFn: adminInquiryService.delete,
    onSuccess: () => {
      toast.success('Inquiry deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-inquiries'] });
    },
    onError: () => toast.error('Failed to delete'),
  });

  const handleDelete = (id: number) => {
    if (window.confirm('Delete this inquiry?')) deleteMutation.mutate(id);
  };

  const inquiries = data?.items || [];

  const statusStyles: Record<string, string> = {
    New: 'bg-ocean/10 text-ocean',
    InProgress: 'bg-accent/10 text-accent',
    Responded: 'bg-success/10 text-success',
    Closed: 'bg-muted text-muted-foreground',
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h2 className="text-xl font-display font-bold text-foreground">Manage Inquiries</h2>
        <p className="text-sm text-muted-foreground">{data?.totalCount || 0} total inquiries</p>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl shadow-card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name or email..."
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {statusOptions.map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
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
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Package</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Message</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="h-4 bg-muted rounded w-16 animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : inquiries.length > 0 ? (
                inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-6 py-4 text-sm text-muted-foreground">#{inq.id}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-foreground">{inq.fullName}</p>
                      <p className="text-xs text-muted-foreground">{inq.email}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{inq.packageId ? `Package #${inq.packageId}` : '—'}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground max-w-[200px] truncate">{inq.message}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyles[inq.status || 'New']}`}>
                        {inq.status || 'New'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedInquiry(inq)}
                          className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-accent transition-colors"
                          title="View details"
                        >
                          <FaEye size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(inq.id!)}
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
                  <td colSpan={7} className="px-6 py-16 text-center text-muted-foreground">No inquiries found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-border">
            <p className="text-sm text-muted-foreground">Page {data.page} of {data.totalPages}</p>
            <div className="flex gap-2">
              <button disabled={!data.hasPrevious} onClick={() => setPage(p => p - 1)} className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Previous</button>
              <button disabled={!data.hasNext} onClick={() => setPage(p => p + 1)} className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedInquiry && (
        <InquiryDetailModal
          inquiry={selectedInquiry}
          onClose={() => setSelectedInquiry(null)}
          onUpdate={(status, priority, adminNotes, assignedToUserId) => updateMutation.mutate({ id: selectedInquiry.id!, status, priority, adminNotes, assignedToUserId })}
          isPending={updateMutation.isPending}
        />
      )}
    </AdminLayout>
  );
};

const InquiryDetailModal = ({
  inquiry,
  onClose,
  onUpdate,
  isPending,
}: {
  inquiry: Inquiry;
  onClose: () => void;
  onUpdate: (status: string, priority: string, notes: string, assignedToUserId?: number | null) => void;
  isPending: boolean;
}) => {
  const [status, setStatus] = useState<string>(inquiry.status || 'New');
  const [priority, setPriority] = useState<string>(String(inquiry.priority ?? 'Normal'));
  const [notes, setNotes] = useState(inquiry.adminNotes || '');
  const [assignedToUserId, setAssignedToUserId] = useState<number | null>(inquiry.assignedToUserId || null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4">
      <div className="bg-card rounded-xl shadow-card-hover w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card">
          <h3 className="text-lg font-display font-bold text-foreground">Inquiry Details</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xl">&times;</button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-muted-foreground">Name</p><p className="font-medium text-foreground">{inquiry.fullName}</p></div>
            <div><p className="text-muted-foreground">Email</p><p className="font-medium text-foreground">{inquiry.email}</p></div>
            <div><p className="text-muted-foreground">Phone</p><p className="font-medium text-foreground">{inquiry.phone}</p></div>
            <div><p className="text-muted-foreground">Persons</p><p className="font-medium text-foreground">{inquiry.numberOfPersons || '—'}</p></div>
            <div><p className="text-muted-foreground">Travel Date</p><p className="font-medium text-foreground">{inquiry.travelDate || '—'}</p></div>
            <div><p className="text-muted-foreground">Package</p><p className="font-medium text-foreground">{inquiry.packageId ? `#${inquiry.packageId}` : 'General'}</p></div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Message</p>
            <p className="text-sm text-foreground bg-secondary rounded-lg p-3">{inquiry.message}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              >
                {['New', 'InProgress', 'Responded', 'Closed'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              >
                {['Low', 'Normal', 'High', 'Urgent'].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Assign To (User ID)</label>
            <input
              type="number"
              value={assignedToUserId || ''}
              onChange={(e) => setAssignedToUserId(e.target.value ? parseInt(e.target.value) : null)}
              placeholder="Enter user ID or leave empty"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Admin Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
              placeholder="Add notes..."
            />
          </div>
          <button
            onClick={() => onUpdate(status, priority, notes, assignedToUserId)}
            disabled={isPending}
            className="w-full py-2.5 bg-gradient-gold text-primary font-semibold text-sm rounded-lg hover:shadow-gold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isPending && <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageInquiriesPage;
