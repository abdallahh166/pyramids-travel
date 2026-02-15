import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaMapMarkerAlt } from 'react-icons/fa';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';
import { adminDestinationService } from '@/services/adminDestinationService';
import type { Destination } from '@/types/destination.types';

const ManageDestinationsPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: destinations, isLoading } = useQuery({
    queryKey: ['admin-destinations', search],
    queryFn: () => adminDestinationService.getAll({ searchTerm: search || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: adminDestinationService.delete,
    onSuccess: () => {
      toast.success('Destination deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-destinations'] });
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to delete destination';
      toast.error(message);
    },
  });

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this destination?')) {
      deleteMutation.mutate(id);
    }
  };

  const destinationList = destinations || [];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">Manage Destinations</h2>
          <p className="text-sm text-muted-foreground">
            {destinationList.length} total destinations
          </p>
        </div>
        <button onClick={() => navigate('/admin/destinations/add')} className="px-5 py-2.5 bg-gradient-gold text-primary font-semibold text-sm rounded-lg hover:shadow-gold transition-all flex items-center gap-2">
          <FaPlus size={12} />
          Add New Destination
        </button>
      </div>

      {/* Search */}
      <div className="bg-card rounded-xl shadow-card p-4 mb-6">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search destinations..."
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
        </div>
      </div>

      {/* Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card rounded-xl shadow-card overflow-hidden animate-pulse">
              <div className="h-40 bg-muted" />
              <div className="p-5 space-y-3">
                <div className="h-5 bg-muted rounded w-2/3" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            </div>
          ))
        ) : destinationList.length > 0 ? (
          destinationList.map((dest) => (
            <div key={dest.id} className="bg-card rounded-xl shadow-card overflow-hidden hover:shadow-card-hover transition-all group">
              <div className="relative h-40 overflow-hidden">
                {dest.imageUrl ? (
                  <img src={dest.imageUrl} alt={dest.nameEn} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full bg-secondary flex items-center justify-center">
                    <FaMapMarkerAlt className="text-muted-foreground" size={32} />
                  </div>
                )}
              </div>
              <div className="p-5">
                <h3 className="text-lg font-display font-bold text-foreground line-clamp-1">{dest.nameEn}</h3>
                <p className="text-sm text-muted-foreground line-clamp-1">{dest.nameAr}</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-muted-foreground">{dest.city && `${dest.city}, `}{dest.country}</span>
                  {dest.packageCount !== undefined && (
                    <span className="px-2.5 py-1 bg-accent/10 text-accent text-xs font-semibold rounded-full">
                      {dest.packageCount} packages
                    </span>
                  )}
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                  <button 
                    onClick={() => navigate(`/admin/destinations/edit/${dest.id}`)}
                    className="flex-1 px-3 py-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-accent transition-colors text-sm font-medium flex items-center justify-center gap-2"
                    title="Edit"
                  >
                    <FaEdit size={14} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(dest.id)}
                    className="flex-1 px-3 py-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors text-sm font-medium flex items-center justify-center gap-2"
                    title="Delete"
                  >
                    <FaTrash size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-16 text-muted-foreground">
            No destinations found
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ManageDestinationsPage;
