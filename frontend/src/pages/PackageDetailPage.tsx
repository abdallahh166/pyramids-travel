import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaClock, FaCheck, FaTimes, FaMapMarkerAlt, FaUsers, FaCalendar, FaArrowLeft } from 'react-icons/fa';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { useUIStore } from '@/store/uiStore';
import { packageImages } from '@/utils/images';
import PackageCard from '@/components/packages/PackageCard';
import { packageService } from '@/services/packageService';
import { inquiryService } from '@/services/inquiryService';
import { getApiError, setValidationErrors } from '@/utils/formError';
import type { Package } from '@/types/package.types';

const inquirySchema = z.object({
  fullName: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Invalid phone number'),
  numberOfPersons: z.coerce.number().min(1, 'At least 1 person'),
  travelDate: z.string().min(1, 'Travel date is required'),
  message: z.string().min(10, 'Message must be at least 10 characters').optional().or(z.literal('')),
});

type InquiryForm = z.infer<typeof inquirySchema>;

const PackageDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useUIStore();

  const { data: pkg, isLoading, error } = useQuery({
    queryKey: ['package', slug],
    queryFn: () => packageService.getBySlug(slug!),
    enabled: !!slug,
  });

  const { data: similarData } = useQuery({
    queryKey: ['packages', 'similar', pkg?.packageType],
    queryFn: () => packageService.getAll({ page: 1, pageSize: 4, packageType: pkg?.packageType }),
    enabled: !!pkg?.packageType,
  });

  const { register, handleSubmit, formState: { errors }, reset, setError } = useForm<InquiryForm>({
    resolver: zodResolver(inquirySchema),
  });

  const onSubmit = async (data: InquiryForm) => {
    if (!pkg) return;
    try {
      await inquiryService.create({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        packageId: pkg.id,
        message: data.message || `Inquiry about ${pkg.titleEn}`,
        travelDate: data.travelDate,
        numberOfPersons: data.numberOfPersons,
      });
      toast.success(language === 'ar' ? 'تم إرسال الاستفسار بنجاح!' : 'Inquiry sent successfully! We\'ll contact you soon.');
      reset();
    } catch (err: unknown) {
      const { message: msg, validationErrors: ve } = getApiError(err);
      if (ve) setValidationErrors(ve, setError);
      toast.error(msg);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h1 className="text-4xl font-display font-bold text-foreground mb-4">Package Not Found</h1>
          <Link to="/packages" className="text-accent hover:underline">Back to Packages</Link>
        </div>
      </div>
    );
  }

  const title = language === 'ar' ? pkg.titleAr : pkg.titleEn;
  const description = language === 'ar' ? pkg.descriptionAr : pkg.descriptionEn;
  const includes = language === 'ar' ? (pkg.includesAr || []) : (pkg.includesEn || []);
  const excludes = language === 'ar' ? (pkg.excludesAr || []) : (pkg.excludesEn || []);
  const itinerary = language === 'ar' ? (pkg.itineraryAr || []) : (pkg.itineraryEn || []);
  const image = pkg.mainImageUrl || packageImages[pkg.slugEn] || '';
  const similarPackages = (similarData?.items || []).filter((p: Package) => p.id !== pkg.id).slice(0, 3);

  return (
    <main>
      {/* Hero */}
      <section className="relative h-72 md:h-96 flex items-end overflow-hidden">
        <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-primary/20" />
        <div className="relative z-10 container mx-auto px-4 pb-10">
          <Link to="/packages" className="inline-flex items-center gap-2 text-primary-foreground/80 text-sm mb-4 hover:text-gold transition-colors">
            <FaArrowLeft size={12} />
            {language === 'ar' ? 'العودة للباقات' : 'Back to Packages'}
          </Link>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-5xl font-display font-bold text-primary-foreground"
          >
            {title}
          </motion.h1>
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <span className="flex items-center gap-1 text-primary-foreground/80 text-sm">
              <FaMapMarkerAlt className="text-gold" size={12} />
              {(pkg.destinationNames || []).join(', ')}
            </span>
            <span className="flex items-center gap-1 text-primary-foreground/80 text-sm">
              <FaClock className="text-gold" size={12} />
              {pkg.durationDays} Days / {pkg.durationNights} Nights
            </span>
            <span className="px-3 py-1 bg-gold/20 text-gold text-xs font-semibold rounded-full">
              {pkg.packageType || 'Tour'}
            </span>
            {pkg.difficultyLevel && (
              <span className="px-3 py-1 bg-primary-foreground/10 text-primary-foreground/80 text-xs font-semibold rounded-full">
                {pkg.difficultyLevel}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-10">
              {/* Price Bar */}
              <div className="bg-card rounded-xl p-6 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  {pkg.originalPrice != null && pkg.originalPrice > pkg.price && (
                    <span className="text-muted-foreground line-through text-lg mr-2">
                      {pkg.currency} {pkg.originalPrice.toLocaleString()}
                    </span>
                  )}
                  <span className="text-3xl font-bold text-accent">{pkg.currency} {pkg.price.toLocaleString()}</span>
                  <span className="text-muted-foreground text-sm ml-2">/ per person</span>
                  {(pkg.discountPercentage || 0) > 0 && (
                    <span className="ml-3 px-2 py-1 bg-destructive text-destructive-foreground text-xs font-bold rounded">
                      Save {pkg.discountPercentage}%
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <FaUsers size={14} />
                  <span>{pkg.minPersons ?? 1}-{pkg.maxPersons ?? 15} persons</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="text-2xl font-display font-bold text-foreground mb-4">Overview</h2>
                <p className="text-muted-foreground leading-relaxed">{description}</p>
              </div>

              {/* Includes / Excludes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {includes.length > 0 && (
                  <div className="bg-card rounded-xl p-6 shadow-card">
                    <h3 className="text-lg font-display font-bold text-foreground mb-4 text-success">What's Included</h3>
                    <ul className="space-y-2">
                      {includes.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-card-foreground">
                          <FaCheck className="text-success mt-1 flex-shrink-0" size={12} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {excludes.length > 0 && (
                  <div className="bg-card rounded-xl p-6 shadow-card">
                    <h3 className="text-lg font-display font-bold text-foreground mb-4 text-destructive">Not Included</h3>
                    <ul className="space-y-2">
                      {excludes.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-card-foreground">
                          <FaTimes className="text-destructive mt-1 flex-shrink-0" size={12} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Itinerary */}
              {itinerary.length > 0 && (
                <div>
                  <h2 className="text-2xl font-display font-bold text-foreground mb-6">Day-by-Day Itinerary</h2>
                  <div className="space-y-4">
                    {itinerary.map((day) => (
                      <motion.div
                        key={day.dayNumber}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="bg-card rounded-xl p-6 shadow-card border-l-4 border-accent"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <span className="w-10 h-10 bg-gradient-gold text-primary rounded-full flex items-center justify-center text-sm font-bold">
                            {day.dayNumber}
                          </span>
                          <h3 className="text-lg font-display font-bold text-card-foreground">{day.title}</h3>
                        </div>
                        <p className="text-muted-foreground text-sm mb-3 ml-13">{day.description}</p>
                        {(day.activities || []).length > 0 && (
                          <div className="flex flex-wrap gap-2 ml-13">
                            {day.activities!.map((act, i) => (
                              <span key={i} className="px-3 py-1 bg-secondary text-secondary-foreground text-xs rounded-full">
                                {act}
                              </span>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar - Inquiry Form */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 bg-card rounded-xl p-6 shadow-card">
                <h3 className="text-xl font-display font-bold text-card-foreground mb-6">
                  {language === 'ar' ? 'مهتم؟ تواصل معنا' : 'Interested? Contact Us'}
                </h3>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">Full Name *</label>
                    <input
                      {...register('fullName')}
                      className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                      placeholder="John Doe"
                    />
                    {errors.fullName && <p className="text-xs text-destructive mt-1">{errors.fullName.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">Email *</label>
                    <input
                      type="email"
                      {...register('email')}
                      className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                      placeholder="your@email.com"
                    />
                    {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">Phone *</label>
                    <input
                      type="tel"
                      {...register('phone')}
                      className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                      placeholder="+20 1234567890"
                    />
                    {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-card-foreground mb-1">Persons *</label>
                      <input
                        type="number"
                        min={1}
                        {...register('numberOfPersons')}
                        className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                        placeholder="2"
                      />
                      {errors.numberOfPersons && <p className="text-xs text-destructive mt-1">{errors.numberOfPersons.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-card-foreground mb-1">
                        <FaCalendar className="inline mr-1" size={10} /> Travel Date *
                      </label>
                      <input
                        type="date"
                        {...register('travelDate')}
                        className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                      />
                      {errors.travelDate && <p className="text-xs text-destructive mt-1">{errors.travelDate.message}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">Message (optional)</label>
                    <textarea
                      {...register('message')}
                      rows={3}
                      className="w-full px-4 py-2.5 border border-border rounded-lg bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
                      placeholder="Tell us about your plans..."
                    />
                    {errors.message && <p className="text-xs text-destructive mt-1">{errors.message.message}</p>}
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-gold text-primary font-bold rounded-lg text-sm hover:shadow-gold transition-all duration-300"
                  >
                    {language === 'ar' ? 'إرسال الاستفسار' : 'Send Inquiry'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Similar Packages */}
      {similarPackages.length > 0 && (
        <section className="py-16 bg-secondary">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-display font-bold text-foreground mb-8">
              {language === 'ar' ? 'قد يعجبك أيضاً' : 'You May Also Like'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {similarPackages.map((p, i) => (
                <PackageCard key={p.id} pkg={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
};

export default PackageDetailPage;
