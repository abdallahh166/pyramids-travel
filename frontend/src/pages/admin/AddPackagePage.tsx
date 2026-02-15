import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FaArrowLeft } from 'react-icons/fa';
import AdminLayout from '@/components/admin/AdminLayout';
import PackageForm from '@/components/admin/PackageForm';
import { adminPackageService } from '@/services/adminPackageService';
import type { Package } from '@/types/package.types';

const AddPackagePage = () => {
  const navigate = useNavigate();

  const createMutation = useMutation({
    mutationFn: async (data: Partial<Package>) => {
      return adminPackageService.create(data);
    },
    onSuccess: (package_) => {
      toast.success('Package created successfully!');
      navigate('/admin/packages');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || 'Failed to create package';
      toast.error(message);
    },
  });

  const handleSubmit = async (data: Partial<Package>) => {
    await createMutation.mutateAsync(data);
  };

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
        <h2 className="text-xl font-display font-bold text-foreground">Create New Package</h2>
        <p className="text-sm text-muted-foreground">Add a new travel package to your catalog</p>
      </div>

      <PackageForm
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending}
      />
    </AdminLayout>
  );
};

export default AddPackagePage;
