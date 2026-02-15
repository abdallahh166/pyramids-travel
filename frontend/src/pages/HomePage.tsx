import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FaCompass, FaShieldAlt, FaHeadset, FaStar, FaArrowRight } from 'react-icons/fa';
import { useUIStore } from '@/store/uiStore';
import { images, destinationImages } from '@/utils/images';
import PackageCard from '@/components/packages/PackageCard';
import { packageService } from '@/services/packageService';
import { destinationService } from '@/services/destinationService';

const features = [
  { icon: FaCompass, titleEn: 'Expert Guides', titleAr: 'مرشدون خبراء', descEn: 'Professional Egyptologists with years of experience', descAr: 'علماء مصريات محترفون بسنوات من الخبرة' },
  { icon: FaShieldAlt, titleEn: 'Best Prices', titleAr: 'أفضل الأسعار', descEn: 'Competitive prices with no hidden fees', descAr: 'أسعار تنافسية بدون رسوم خفية' },
  { icon: FaHeadset, titleEn: '24/7 Support', titleAr: 'دعم على مدار الساعة', descEn: 'Round-the-clock assistance wherever you are', descAr: 'مساعدة على مدار الساعة أينما كنت' },
  { icon: FaStar, titleEn: 'Memorable Experiences', titleAr: 'تجارب لا تُنسى', descEn: 'Curated journeys you\'ll treasure forever', descAr: 'رحلات مصممة بعناية ستبقى في ذاكرتك' },
];

const HomePage = () => {
  const { language } = useUIStore();
  const { data: featuredPackages = [], isError: packagesError } = useQuery({
    queryKey: ['packages', 'featured'],
    queryFn: () => packageService.getFeatured(6),
  });
  const { data: destinations = [], isError: destinationsError } = useQuery({
    queryKey: ['destinations', 'active'],
    queryFn: destinationService.getActive,
  });

  useEffect(() => {
    if (packagesError) toast.error('Failed to load featured packages');
    if (destinationsError) toast.error('Failed to load destinations');
  }, [packagesError, destinationsError]);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
        <img
          src={images.heroPyramids}
          alt="Pyramids of Giza at sunset"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute inset-0 bg-primary/30" />
        
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.span
              className="inline-block text-gold-light text-sm tracking-[0.3em] uppercase mb-4 font-medium"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {language === 'ar' ? 'مرحباً بك في مصر' : 'Welcome to Egypt'}
            </motion.span>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-primary-foreground mb-6 leading-tight">
              {language === 'ar' ? (
                <>استكشف عجائب<br /><span className="text-gradient-gold">مصر القديمة</span></>
              ) : (
                <>Explore Egypt's<br /><span className="text-gradient-gold">Ancient Wonders</span></>
              )}
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto mb-10">
              {language === 'ar'
                ? 'اكتشف تجارب سفر لا تُنسى مع أفضل الباقات السياحية'
                : 'Discover unforgettable travel experiences with expertly curated tours and packages'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/packages"
                className="px-8 py-4 bg-gradient-gold text-primary font-bold rounded-full text-lg hover:shadow-gold transition-all duration-300 hover:scale-105 inline-flex items-center justify-center gap-2"
              >
                {language === 'ar' ? 'تصفح الباقات' : 'Browse Packages'}
                <FaArrowRight size={14} />
              </Link>
              <Link
                to="/contact"
                className="px-8 py-4 border-2 border-primary-foreground/30 text-primary-foreground font-semibold rounded-full text-lg hover:bg-primary-foreground/10 transition-all duration-300 inline-flex items-center justify-center"
              >
                {language === 'ar' ? 'تواصل معنا' : 'Contact Us'}
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-primary-foreground/30 flex items-start justify-center pt-2">
            <div className="w-1.5 h-1.5 rounded-full bg-gold" />
          </div>
        </motion.div>
      </section>

      {/* Featured Packages */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-accent text-sm tracking-[0.2em] uppercase font-medium">
              {language === 'ar' ? 'باقاتنا المميزة' : 'Featured Packages'}
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2">
              {language === 'ar' ? 'اكتشف أفضل الرحلات' : 'Discover Our Best Tours'}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPackages.length > 0 ? (
              featuredPackages.map((pkg, i) => (
                <PackageCard key={pkg.id} pkg={pkg} index={i} />
              ))
            ) : (
              <p className="col-span-full text-center text-muted-foreground py-8">No featured packages yet. Check back soon!</p>
            )}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 px-8 py-3 border-2 border-accent text-accent font-semibold rounded-full hover:bg-accent hover:text-accent-foreground transition-all duration-300"
            >
              {language === 'ar' ? 'عرض جميع الباقات' : 'View All Packages'}
              <FaArrowRight size={12} />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-accent text-sm tracking-[0.2em] uppercase font-medium">
              {language === 'ar' ? 'لماذا نحن' : 'Why Choose Us'}
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2">
              {language === 'ar' ? 'ما يميزنا عن غيرنا' : 'What Sets Us Apart'}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-8 rounded-xl shadow-card text-center hover:shadow-card-hover transition-all duration-300 group"
              >
                <div className="w-16 h-16 bg-gradient-gold rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform duration-300">
                  <feat.icon className="text-primary" size={24} />
                </div>
                <h3 className="text-lg font-display font-bold text-card-foreground mb-2">
                  {language === 'ar' ? feat.titleAr : feat.titleEn}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language === 'ar' ? feat.descAr : feat.descEn}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Preview */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-accent text-sm tracking-[0.2em] uppercase font-medium">
              {language === 'ar' ? 'وجهاتنا' : 'Our Destinations'}
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mt-2">
              {language === 'ar' ? 'استكشف أجمل الوجهات' : 'Explore Beautiful Destinations'}
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {destinations.map((dest, i) => (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/packages?destination=${dest.nameEn}`}
                  className="group relative block aspect-[3/4] rounded-xl overflow-hidden"
                >
                  <img
                    src={destinationImages[dest.nameEn] || ''}
                    alt={language === 'ar' ? dest.nameAr : dest.nameEn}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-primary-foreground font-display font-bold text-lg">
                      {language === 'ar' ? dest.nameAr : dest.nameEn}
                    </h3>
                    {dest.packageCount != null && (
                      <p className="text-primary-foreground/70 text-xs">
                        {dest.packageCount} {language === 'ar' ? 'باقة' : 'packages'}
                      </p>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 overflow-hidden">
        <img
          src={images.nileCruise}
          alt="Nile cruise"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-primary/80" />
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-display font-bold text-primary-foreground mb-6">
              {language === 'ar' ? 'هل أنت مستعد لبدء رحلتك؟' : 'Ready to Start Your Journey?'}
            </h2>
            <p className="text-lg text-primary-foreground/80 max-w-xl mx-auto mb-10">
              {language === 'ar'
                ? 'تواصل معنا اليوم ودعنا نساعدك في التخطيط لرحلة أحلامك إلى مصر'
                : 'Get in touch today and let us help you plan your dream trip to Egypt'}
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-10 py-4 bg-gradient-gold text-primary font-bold rounded-full text-lg hover:shadow-gold transition-all duration-300 hover:scale-105"
            >
              {language === 'ar' ? 'تواصل معنا' : 'Contact Us Now'}
              <FaArrowRight size={14} />
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
};

export default HomePage;
