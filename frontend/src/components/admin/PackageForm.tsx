import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FaPlus, FaTrash, FaTimes, FaUpload } from 'react-icons/fa';
import { toast } from 'sonner';
import type { Package, PackageImage } from '@/types/package.types';
import { uploadService } from '@/services/uploadService';

const packageFormSchema = z.object({
  titleEn: z.string().min(3, 'English title must be at least 3 characters'),
  titleAr: z.string().min(3, 'Arabic title must be at least 3 characters'),
  descriptionEn: z.string().min(10, 'English description must be at least 10 characters'),
  descriptionAr: z.string().min(10, 'Arabic description must be at least 10 characters'),
  price: z.coerce.number().min(1, 'Price must be greater than 0'),
  originalPrice: z.coerce.number().optional().nullable(),
  currency: z.string().min(1, 'Currency is required'),
  durationDays: z.coerce.number().min(1, 'Duration days must be at least 1'),
  durationNights: z.coerce.number().min(0, 'Duration nights cannot be negative'),
  packageType: z.string().min(1, 'Package type is required'),
  difficultyLevel: z.string().optional(),
  minPersons: z.coerce.number().min(1, 'Minimum persons must be at least 1'),
  maxPersons: z.coerce.number().min(1, 'Maximum persons must be at least 1'),
  mainImageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  displayOrder: z.coerce.number().min(0, 'Display order must be 0 or greater'),
  metaTitleEn: z.string().optional(),
  metaTitleAr: z.string().optional(),
  metaDescriptionEn: z.string().optional(),
  metaDescriptionAr: z.string().optional(),
});

type PackageFormData = z.infer<typeof packageFormSchema>;

interface PackageFormProps {
  initialData?: Package;
  isLoading?: boolean;
  onSubmit: (data: Partial<Package>) => Promise<void>;
}

const packageTypes = ['Cultural', 'Adventure', 'Beach', 'Family', 'Luxury', 'Historical', 'Desert'];
const difficultyLevels = ['Easy', 'Moderate', 'Challenging', 'Extreme'];
const currencies = ['USD', 'EUR', 'EGP', 'GBP'];

const PackageForm = ({ initialData, isLoading = false, onSubmit }: PackageFormProps) => {
  const [includesEn, setIncludesEn] = useState<string[]>(initialData?.includesEn || []);
  const [includesAr, setIncludesAr] = useState<string[]>(initialData?.includesAr || []);
  const [excludesEn, setExcludesEn] = useState<string[]>(initialData?.excludesEn || []);
  const [excludesAr, setExcludesAr] = useState<string[]>(initialData?.excludesAr || []);
  const [newIncludeEn, setNewIncludeEn] = useState('');
  const [newIncludeAr, setNewIncludeAr] = useState('');
  const [newExcludeEn, setNewExcludeEn] = useState('');
  const [newExcludeAr, setNewExcludeAr] = useState('');
  const [selectedDestinations, setSelectedDestinations] = useState<number[]>(
    initialData?.destinations?.map(d => d.id) || []
  );
  const [packageImages, setPackageImages] = useState<PackageImage[]>(initialData?.images || []);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, formState: { errors }, control, watch } = useForm<PackageFormData>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: {
      titleEn: initialData?.titleEn || '',
      titleAr: initialData?.titleAr || '',
      descriptionEn: initialData?.descriptionEn || '',
      descriptionAr: initialData?.descriptionAr || '',
      price: initialData?.price || 0,
      originalPrice: initialData?.originalPrice || null,
      currency: initialData?.currency || 'USD',
      durationDays: initialData?.durationDays || 1,
      durationNights: initialData?.durationNights || 0,
      packageType: initialData?.packageType || '',
      difficultyLevel: initialData?.difficultyLevel || 'Moderate',
      minPersons: initialData?.minPersons || 1,
      maxPersons: initialData?.maxPersons || 10,
      mainImageUrl: initialData?.mainImageUrl || '',
      isActive: initialData?.isActive !== false,
      isFeatured: initialData?.isFeatured || false,
      displayOrder: initialData?.displayOrder || 0,
      metaTitleEn: initialData?.metaTitleEn || '',
      metaTitleAr: initialData?.metaTitleAr || '',
      metaDescriptionEn: initialData?.metaDescriptionEn || '',
      metaDescriptionAr: initialData?.metaDescriptionAr || '',
    },
  });

  const handleFormSubmit = async (formData: PackageFormData) => {
    try {
      const submitData = {
        ...formData,
        includesEn,
        includesAr,
        excludesEn,
        excludesAr,
        destinationIds: selectedDestinations,
        images: packageImages,
      };
      await onSubmit(submitData);
    } catch (error) {
      toast.error('Failed to save package');
    }
  };

  const addInclude = (lang: 'en' | 'ar') => {
    if (lang === 'en' && newIncludeEn.trim()) {
      setIncludesEn([...includesEn, newIncludeEn.trim()]);
      setNewIncludeEn('');
    } else if (lang === 'ar' && newIncludeAr.trim()) {
      setIncludesAr([...includesAr, newIncludeAr.trim()]);
      setNewIncludeAr('');
    }
  };

  const removeInclude = (lang: 'en' | 'ar', index: number) => {
    if (lang === 'en') {
      setIncludesEn(includesEn.filter((_, i) => i !== index));
    } else {
      setIncludesAr(includesAr.filter((_, i) => i !== index));
    }
  };

  const addExclude = (lang: 'en' | 'ar') => {
    if (lang === 'en' && newExcludeEn.trim()) {
      setExcludesEn([...excludesEn, newExcludeEn.trim()]);
      setNewExcludeEn('');
    } else if (lang === 'ar' && newExcludeAr.trim()) {
      setExcludesAr([...excludesAr, newExcludeAr.trim()]);
      setNewExcludeAr('');
    }
  };

  const removeExclude = (lang: 'en' | 'ar', index: number) => {
    if (lang === 'en') {
      setExcludesEn(excludesEn.filter((_, i) => i !== index));
    } else {
      setExcludesAr(excludesAr.filter((_, i) => i !== index));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      for (const file of files) {
        const result = await uploadService.uploadImage(file);
        setPackageImages([
          ...packageImages,
          {
            imageUrl: result.fileUrl,
            altTextEn: '',
            altTextAr: '',
            displayOrder: packageImages.length,
          },
        ]);
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  const removeImage = (index: number) => {
    setPackageImages(packageImages.filter((_, i) => i !== index));
  };

  const updateImageAltText = (index: number, lang: 'en' | 'ar', text: string) => {
    const updated = [...packageImages];
    if (lang === 'en') {
      updated[index].altTextEn = text;
    } else {
      updated[index].altTextAr = text;
    }
    setPackageImages(updated);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-8">
      {/* Basic Information */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-6">
        <h3 className="text-lg font-display font-bold text-foreground">Basic Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Title (English) *</label>
            <input
              {...register('titleEn')}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              placeholder="Package title in English"
            />
            {errors.titleEn && <p className="text-xs text-destructive mt-1">{errors.titleEn.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Title (Arabic) *</label>
            <input
              {...register('titleAr')}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              placeholder="عنوان الباقة بالعربية"
              dir="rtl"
            />
            {errors.titleAr && <p className="text-xs text-destructive mt-1">{errors.titleAr.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Description (English) *</label>
            <textarea
              {...register('descriptionEn')}
              rows={3}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
              placeholder="Detailed description in English"
            />
            {errors.descriptionEn && <p className="text-xs text-destructive mt-1">{errors.descriptionEn.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Description (Arabic) *</label>
            <textarea
              {...register('descriptionAr')}
              rows={3}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
              placeholder="وصف تفصيلي بالعربية"
              dir="rtl"
            />
            {errors.descriptionAr && <p className="text-xs text-destructive mt-1">{errors.descriptionAr.message}</p>}
          </div>
        </div>

        {/* Main Image */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Main Image URL</label>
          <input
            {...register('mainImageUrl')}
            type="url"
            className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            placeholder="https://example.com/image.jpg"
          />
          {errors.mainImageUrl && <p className="text-xs text-destructive mt-1">{errors.mainImageUrl.message}</p>}
        </div>
      </div>

      {/* Package Images Gallery */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
        <h3 className="text-lg font-display font-bold text-foreground">Package Images</h3>
        
        {/* Upload Area */}
        <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
          <label className="cursor-pointer">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-2">
              <FaUpload className="text-accent text-2xl" />
              <span className="text-sm text-foreground font-medium">
                {uploading ? 'Uploading...' : 'Click to upload or drag images'}
              </span>
              <span className="text-xs text-muted-foreground">PNG, JPG, GIF, WebP (Max 5MB)</span>
            </div>
          </label>
        </div>

        {/* Image Grid */}
        {packageImages.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {packageImages.map((image, idx) => (
              <div key={idx} className="space-y-2">
                <div className="relative group">
                  <img 
                    src={image.imageUrl} 
                    alt={image.altTextEn || `Package image ${idx + 1}`}
                    className="w-full h-32 object-cover rounded-lg border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 bg-destructive text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
                <div className="space-y-1">
                  <input
                    type="text"
                    placeholder="Alt text (EN)"
                    value={image.altTextEn || ''}
                    onChange={(e) => updateImageAltText(idx, 'en', e.target.value)}
                    className="w-full px-2 py-1 border border-border rounded text-xs bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
                  />
                  <input
                    type="text"
                    placeholder="Alt text (AR)"
                    value={image.altTextAr || ''}
                    onChange={(e) => updateImageAltText(idx, 'ar', e.target.value)}
                    className="w-full px-2 py-1 border border-border rounded text-xs bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
                    dir="rtl"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {packageImages.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">No images uploaded yet</p>
        )}
      </div>

      {/* Pricing & Duration */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-6">
        <h3 className="text-lg font-display font-bold text-foreground">Pricing & Duration</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Price *</label>
            <input
              {...register('price')}
              type="number"
              step="0.01"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              placeholder="0.00"
            />
            {errors.price && <p className="text-xs text-destructive mt-1">{errors.price.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Original Price</label>
            <input
              {...register('originalPrice')}
              type="number"
              step="0.01"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Currency *</label>
            <select
              {...register('currency')}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              {currencies.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Duration (Days) *</label>
            <input
              {...register('durationDays')}
              type="number"
              min="1"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            {errors.durationDays && <p className="text-xs text-destructive mt-1">{errors.durationDays.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Duration (Nights) *</label>
            <input
              {...register('durationNights')}
              type="number"
              min="0"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            {errors.durationNights && <p className="text-xs text-destructive mt-1">{errors.durationNights.message}</p>}
          </div>
        </div>
      </div>

      {/* Package Details */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-6">
        <h3 className="text-lg font-display font-bold text-foreground">Package Details</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Package Type *</label>
            <select
              {...register('packageType')}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              <option value="">Select a type</option>
              {packageTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            {errors.packageType && <p className="text-xs text-destructive mt-1">{errors.packageType.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Difficulty Level</label>
            <select
              {...register('difficultyLevel')}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              {difficultyLevels.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Min Persons *</label>
            <input
              {...register('minPersons')}
              type="number"
              min="1"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            {errors.minPersons && <p className="text-xs text-destructive mt-1">{errors.minPersons.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Max Persons *</label>
            <input
              {...register('maxPersons')}
              type="number"
              min="1"
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
            {errors.maxPersons && <p className="text-xs text-destructive mt-1">{errors.maxPersons.message}</p>}
          </div>
        </div>
        {/* Status & Display */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                {...register('isActive')}
                type="checkbox"
                className="w-4 h-4 rounded border-border accent-accent"
              />
              <span className="text-sm text-foreground">Active Package</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                {...register('isFeatured')}
                type="checkbox"
                className="w-4 h-4 rounded border-border accent-accent"
              />
              <span className="text-sm text-foreground">Featured Package</span>
            </label>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Display Order</label>
              <input
                {...register('displayOrder')}
                type="number"
                min="0"
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                placeholder="0"
              />
            </div>
          </div>
          {errors.displayOrder && <p className="text-xs text-destructive">{errors.displayOrder.message}</p>}
        </div>
      </div>

      {/* Meta Tags */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
        <h3 className="text-lg font-display font-bold text-foreground">SEO Meta Tags</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Meta Title (English)</label>
            <input
              {...register('metaTitleEn')}
              type="text"
              placeholder="SEO title in English"
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
            />
            {errors.metaTitleEn && <span className="text-xs text-red-500">{errors.metaTitleEn.message}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Meta Title (Arabic)</label>
            <input
              {...register('metaTitleAr')}
              type="text"
              placeholder="عنوان SEO بالعربية"
              dir="rtl"
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm"
            />
            {errors.metaTitleAr && <span className="text-xs text-red-500">{errors.metaTitleAr.message}</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Meta Description (English)</label>
            <textarea
              {...register('metaDescriptionEn')}
              placeholder="SEO meta description in English"
              rows={3}
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm resize-none"
            />
            {errors.metaDescriptionEn && <span className="text-xs text-red-500">{errors.metaDescriptionEn.message}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Meta Description (Arabic)</label>
            <textarea
              {...register('metaDescriptionAr')}
              placeholder="وصف SEO بالعربية"
              dir="rtl"
              rows={3}
              className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 text-sm resize-none"
            />
            {errors.metaDescriptionAr && <span className="text-xs text-red-500">{errors.metaDescriptionAr.message}</span>}
          </div>
        </div>
      </div>

      {/* What's Included */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
        <h3 className="text-lg font-display font-bold text-foreground">What's Included</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">English</label>
            <div className="space-y-2">
              {includesEn.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between bg-secondary rounded p-2">
                  <span className="text-sm text-foreground">{item}</span>
                  <button
                    type="button"
                    onClick={() => removeInclude('en', idx)}
                    className="text-destructive hover:text-destructive/80"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  value={newIncludeEn}
                  onChange={(e) => setNewIncludeEn(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addInclude('en')}
                  className="flex-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                  placeholder="Add item..."
                />
                <button
                  type="button"
                  onClick={() => addInclude('en')}
                  className="px-3 py-2 bg-accent rounded-lg text-primary hover:bg-accent/80 transition-colors"
                >
                  <FaPlus size={14} />
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Arabic</label>
            <div className="space-y-2">
              {includesAr.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between bg-secondary rounded p-2" dir="rtl">
                  <span className="text-sm text-foreground">{item}</span>
                  <button
                    type="button"
                    onClick={() => removeInclude('ar', idx)}
                    className="text-destructive hover:text-destructive/80"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              ))}
              <div className="flex gap-2" dir="rtl">
                <button
                  type="button"
                  onClick={() => addInclude('ar')}
                  className="px-3 py-2 bg-accent rounded-lg text-primary hover:bg-accent/80 transition-colors"
                >
                  <FaPlus size={14} />
                </button>
                <input
                  value={newIncludeAr}
                  onChange={(e) => setNewIncludeAr(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addInclude('ar')}
                  className="flex-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                  placeholder="أضف عنصر..."
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* What's Excluded */}
      <div className="bg-card rounded-xl shadow-card p-6 space-y-4">
        <h3 className="text-lg font-display font-bold text-foreground">What's Excluded</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">English</label>
            <div className="space-y-2">
              {excludesEn.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between bg-secondary rounded p-2">
                  <span className="text-sm text-foreground">{item}</span>
                  <button
                    type="button"
                    onClick={() => removeExclude('en', idx)}
                    className="text-destructive hover:text-destructive/80"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  value={newExcludeEn}
                  onChange={(e) => setNewExcludeEn(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addExclude('en')}
                  className="flex-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                  placeholder="Add item..."
                />
                <button
                  type="button"
                  onClick={() => addExclude('en')}
                  className="px-3 py-2 bg-accent rounded-lg text-primary hover:bg-accent/80 transition-colors"
                >
                  <FaPlus size={14} />
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Arabic</label>
            <div className="space-y-2">
              {excludesAr.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between bg-secondary rounded p-2" dir="rtl">
                  <span className="text-sm text-foreground">{item}</span>
                  <button
                    type="button"
                    onClick={() => removeExclude('ar', idx)}
                    className="text-destructive hover:text-destructive/80"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              ))}
              <div className="flex gap-2" dir="rtl">
                <button
                  type="button"
                  onClick={() => addExclude('ar')}
                  className="px-3 py-2 bg-accent rounded-lg text-primary hover:bg-accent/80 transition-colors"
                >
                  <FaPlus size={14} />
                </button>
                <input
                  value={newExcludeAr}
                  onChange={(e) => setNewExcludeAr(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addExclude('ar')}
                  className="flex-1 px-3 py-2 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                  placeholder="أضف عنصر..."
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-4 justify-end">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-6 py-2.5 border border-border rounded-lg text-foreground hover:bg-secondary transition-colors text-sm font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2.5 bg-gradient-gold text-primary font-semibold text-sm rounded-lg hover:shadow-gold transition-all disabled:opacity-50 flex items-center gap-2"
        >
          {isLoading && <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
          {initialData ? 'Update Package' : 'Create Package'}
        </button>
      </div>
    </form>
  );
};

export default PackageForm;
