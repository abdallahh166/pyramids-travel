import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FaArrowLeft } from 'react-icons/fa';
import AdminLayout from '@/components/admin/AdminLayout';
import DestinationForm from '@/components/admin/DestinationForm';
import { adminDestinationService } from '@/services/adminDestinationService';
import type { Destination } from '@/types/destination.types';

const EditDestinationPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const destinationId = parseInt(id || '0', 10);

  const { data: destination, isLoading: isLoadingDestination } = useQuery({
    queryKey: ['admin-destination', destinationId],
    queryFn: () => adminDestinationService.getById(destinationId),
    enabled: destinationId > 0,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<Destination>) => {
      return adminDestinationService.update(destinationId, data);
    },
    onSuccess: () => {
      toast.success('Destination updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['admin-destinations'] });
      navigate('/admin/destinations');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update destination';
      toast.error(message);
    },
  });

  const handleSubmit = async (data: Partial<Destination>) => {
    await updateMutation.mutateAsync(data);
  };

  if (isLoadingDestination) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/destinations')}
          className="inline-flex items-center gap-2 text-accent hover:text-accent/80 transition-colors mb-4"
        >
          <FaArrowLeft size={14} />
          Back to Destinations
        </button>
        <h2 className="text-xl font-display font-bold text-foreground">Edit Destination</h2>
        <p className="text-sm text-muted-foreground">Update destination details and information</p>
      </div>

      <DestinationForm
        initialData={destination || undefined}
        onSubmit={handleSubmit}
        isLoading={updateMutation.isPending}
      />
    </AdminLayout>
  );
};

export default EditDestinationPage;
