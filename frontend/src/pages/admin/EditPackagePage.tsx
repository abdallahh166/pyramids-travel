import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FaArrowLeft } from 'react-icons/fa';
import AdminLayout from '@/components/admin/AdminLayout';
import PackageForm from '@/components/admin/PackageForm';
import { adminPackageService } from '@/services/adminPackageService';
import { packageService } from '@/services/packageService';
import type { Package } from '@/types/package.types';

const EditPackagePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const packageId = parseInt(id || '0', 10);

  const { data: package_, isLoading: isLoadingPackage } = useQuery({
    queryKey: ['admin-package', packageId],
    queryFn: () => packageService.getById(packageId),
    enabled: packageId > 0,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<Package>) => {
      return adminPackageService.update(packageId, data);
    },
    onSuccess: () => {
      toast.success('Package updated successfully!');
      navigate('/admin/packages');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to update package';
      toast.error(message);
    },
  });

  const handleSubmit = async (data: Partial<Package>) => {
    await updateMutation.mutateAsync(data);
  };

  if (isLoadingPackage) {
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
          onClick={() => navigate('/admin/packages')}
          className="inline-flex items-center gap-2 text-accent hover:text-accent/80 transition-colors mb-4"
        >
          <FaArrowLeft size={14} />
          Back to Packages
        </button>
        <h2 className="text-xl font-display font-bold text-foreground">Edit Package</h2>
        <p className="text-sm text-muted-foreground">Update package details and information</p>
      </div>

      <PackageForm
        initialData={package_ || undefined}
        onSubmit={handleSubmit}
        isLoading={updateMutation.isPending}
      />
    </AdminLayout>
  );
};

export default EditPackagePage;
