import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FaTimes } from 'react-icons/fa';
import { toast } from 'sonner';
import type { Destination } from '@/types/destination.types';

const destinationFormSchema = z.object({
  nameEn: z.string().min(2, 'English name must be at least 2 characters'),
  nameAr: z.string().min(2, 'Arabic name must be at least 2 characters'),
  descriptionEn: z.string().min(10, 'English description must be at least 10 characters').optional().or(z.literal('')),
  descriptionAr: z.string().min(10, 'Arabic description must be at least 10 characters').optional().or(z.literal('')),
  country: z.string().min(2, 'Country is required'),
  city: z.string().optional().or(z.literal('')),
  imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
  displayOrder: z.coerce.number().min(0).optional(),
});

type DestinationFormData = z.infer<typeof destinationFormSchema>;

interface DestinationFormProps {
  initialData?: Destination;
  isLoading?: boolean;
  onSubmit: (data: Partial<Destination>) => Promise<void>;
}

const DestinationForm = ({ initialData, isLoading = false, onSubmit }: DestinationFormProps) => {
  const { register, handleSubmit, formState: { errors } } = useForm<DestinationFormData>({
    resolver: zodResolver(destinationFormSchema),
    defaultValues: {
      nameEn: initialData?.nameEn || '',
      nameAr: initialData?.nameAr || '',
      descriptionEn: initialData?.descriptionEn || '',
      descriptionAr: initialData?.descriptionAr || '',
      country: initialData?.country || '',
      city: initialData?.city || '',
      imageUrl: initialData?.imageUrl || '',
      displayOrder: initialData?.displayOrder || 0,
    },
  });

  const handleFormSubmit = async (formData: DestinationFormData) => {
    try {
      const submitData = {
        ...formData,
        descriptionEn: formData.descriptionEn || undefined,
        descriptionAr: formData.descriptionAr || undefined,
        city: formData.city || undefined,
        imageUrl: formData.imageUrl || undefined,
      };
      await onSubmit(submitData);
    } catch (error) {
      toast.error('Failed to save destination');
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Basic Information */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
        <h3 className="text-lg font-display font-bold text-foreground">Basic Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Name (English) *</label>
            <input
              {...register('nameEn')}
              type="text"
              placeholder="Destination name in English"
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
            />
            {errors.nameEn && <span className="text-xs text-red-500">{errors.nameEn.message}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Name (Arabic) *</label>
            <input
              {...register('nameAr')}
              type="text"
              placeholder="اسم الوجهة بالعربية"
              dir="rtl"
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
            />
            {errors.nameAr && <span className="text-xs text-red-500">{errors.nameAr.message}</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Country *</label>
            <input
              {...register('country')}
              type="text"
              placeholder="e.g., Egypt, Tunisia, Morocco"
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
            />
            {errors.country && <span className="text-xs text-red-500">{errors.country.message}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">City</label>
            <input
              {...register('city')}
              type="text"
              placeholder="e.g., Cairo, Tunis, Marrakech"
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
            />
            {errors.city && <span className="text-xs text-red-500">{errors.city.message}</span>}
          </div>
        </div>
      </div>

      {/* Images & Display */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
        <h3 className="text-lg font-display font-bold text-foreground">Images & Display</h3>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Image URL</label>
          <input
            {...register('imageUrl')}
            type="url"
            placeholder="https://example.com/image.jpg"
            className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
          />
          {initialData?.imageUrl && (
            <div className="mt-3 w-20 h-20 rounded-lg overflow-hidden border border-border">
              <img src={initialData.imageUrl} alt="" className="w-full h-full object-cover" />
            </div>
          )}
          {errors.imageUrl && <span className="text-xs text-red-500">{errors.imageUrl.message}</span>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Display Order</label>
          <input
            {...register('displayOrder')}
            type="number"
            placeholder="0"
            min="0"
            className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
          />
          {errors.displayOrder && <span className="text-xs text-red-500">{errors.displayOrder.message}</span>}
        </div>
      </div>

      {/* Description */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
        <h3 className="text-lg font-display font-bold text-foreground">Description</h3>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Description (English)</label>
          <textarea
            {...register('descriptionEn')}
            placeholder="Describe this destination in English"
            rows={4}
            className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm resize-none"
          />
          {errors.descriptionEn && <span className="text-xs text-red-500">{errors.descriptionEn.message}</span>}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Description (Arabic)</label>
          <textarea
            {...register('descriptionAr')}
            placeholder="وصف الوجهة بالعربية"
            dir="rtl"
            rows={4}
            className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm resize-none"
          />
          {errors.descriptionAr && <span className="text-xs text-red-500">{errors.descriptionAr.message}</span>}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-4">
        <button
          type="button"
          disabled={isLoading}
          className="px-6 py-2.5 text-foreground font-semibold text-sm rounded-lg border border-border hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2.5 bg-gradient-gold text-primary font-semibold text-sm rounded-lg hover:shadow-gold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            'Save Destination'
          )}
        </button>
      </div>
    </form>
  );
};

export default DestinationForm;
