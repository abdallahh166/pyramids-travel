import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FaArrowLeft } from 'react-icons/fa';
import AdminLayout from '@/components/admin/AdminLayout';
import DestinationForm from '@/components/admin/DestinationForm';
import { adminDestinationService } from '@/services/adminDestinationService';
import type { Destination } from '@/types/destination.types';

const AddDestinationPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: Partial<Destination>) => {
      return adminDestinationService.create(data);
    },
    onSuccess: () => {
      toast.success('Destination created successfully!');
      queryClient.invalidateQueries({ queryKey: ['admin-destinations'] });
      navigate('/admin/destinations');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create destination';
      toast.error(message);
    },
  });

  const handleSubmit = async (data: Partial<Destination>) => {
    await createMutation.mutateAsync(data);
  };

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
        <h2 className="text-xl font-display font-bold text-foreground">Add New Destination</h2>
        <p className="text-sm text-muted-foreground">Create a new destination for your packages</p>
      </div>

      <DestinationForm
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending}
      />
    </AdminLayout>
  );
};

export default AddDestinationPage;
