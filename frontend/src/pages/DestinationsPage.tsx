import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useUIStore } from '@/store/uiStore';
import { destinationImages, images } from '@/utils/images';
import { destinationService } from '@/services/destinationService';

const DestinationsPage = () => {
  const { language } = useUIStore();
  const { data: destinations = [], isLoading, isError } = useQuery({
    queryKey: ['destinations', 'active'],
    queryFn: destinationService.getActive,
  });

  useEffect(() => {
    if (isError) toast.error('Failed to load destinations');
  }, [isError]);

  return (
    <main>
      {/* Hero */}
      <section className="relative h-64 md:h-80 flex items-end overflow-hidden">
        <img src={images.aswan} alt="Aswan" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-primary/60" />
        <div className="relative z-10 container mx-auto px-4 pb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-gold-light text-sm tracking-widest uppercase mb-2">
              {language === 'ar' ? 'الرئيسية / الوجهات' : 'Home / Destinations'}
            </p>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-primary-foreground">
              {language === 'ar' ? 'استكشف وجهاتنا' : 'Explore Our Destinations'}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Grid */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[4/3] bg-card rounded-xl shadow-card animate-pulse" />
              ))}
            </div>
          ) : destinations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {destinations.map((dest, i) => (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link
                  to={`/packages?destination=${dest.nameEn}`}
                  className="group block relative aspect-[4/3] rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300"
                >
                  <img
                    src={destinationImages[dest.nameEn] || ''}
                    alt={language === 'ar' ? dest.nameAr : dest.nameEn}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="text-2xl font-display font-bold text-primary-foreground mb-1">
                      {language === 'ar' ? dest.nameAr : dest.nameEn}
                    </h3>
                    <p className="text-primary-foreground/70 text-sm">{dest.country} • {dest.city}</p>
                    {dest.packageCount != null && (
                      <p className="text-gold text-sm font-semibold mt-2">
                        {dest.packageCount} {language === 'ar' ? 'باقة متاحة' : 'packages available'}
                      </p>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
          ) : (
            <p className="text-center text-muted-foreground py-12">No destinations available yet.</p>
          )}
        </div>
      </section>
    </main>
  );
};

export default DestinationsPage;
