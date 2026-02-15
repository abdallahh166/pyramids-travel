import { motion } from 'framer-motion';
import { FaHeart, FaGlobe, FaAward, FaUsers } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useUIStore } from '@/store/uiStore';
import { images } from '@/utils/images';

const stats = [
  { value: '10+', labelEn: 'Years Experience', labelAr: 'سنوات خبرة' },
  { value: '5000+', labelEn: 'Happy Customers', labelAr: 'عميل سعيد' },
  { value: '50+', labelEn: 'Destinations', labelAr: 'وجهة' },
  { value: '200+', labelEn: 'Tours Completed', labelAr: 'رحلة مكتملة' },
];

const values = [
  { icon: FaHeart, titleEn: 'Passion', titleAr: 'شغف', descEn: 'We are passionate about sharing the beauty and history of Egypt with the world.', descAr: 'نحن شغوفون بمشاركة جمال وتاريخ مصر مع العالم.' },
  { icon: FaGlobe, titleEn: 'Sustainability', titleAr: 'استدامة', descEn: 'We promote responsible tourism that preserves heritage sites and communities.', descAr: 'نعزز السياحة المسؤولة التي تحافظ على المواقع التراثية.' },
  { icon: FaAward, titleEn: 'Excellence', titleAr: 'تميز', descEn: 'We strive for the highest standards in every tour and service we provide.', descAr: 'نسعى لأعلى المعايير في كل جولة وخدمة نقدمها.' },
  { icon: FaUsers, titleEn: 'Community', titleAr: 'مجتمع', descEn: 'We support local communities and employ local guides and staff.', descAr: 'ندعم المجتمعات المحلية ونوظف مرشدين محليين.' },
];

const AboutPage = () => {
  const { language } = useUIStore();

  return (
    <main>
      {/* Hero */}
      <section className="relative h-64 md:h-80 flex items-end overflow-hidden">
        <img src={images.aboutHero} alt="About us" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-primary/60" />
        <div className="relative z-10 container mx-auto px-4 pb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-gold-light text-sm tracking-widest uppercase mb-2">
              {language === 'ar' ? 'من نحن' : 'About Us'}
            </p>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-primary-foreground">
              {language === 'ar' ? 'وكالة بيراميدز للسفر' : 'Pyramids Travel Agency'}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Story */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-accent text-sm tracking-[0.2em] uppercase font-medium">Our Story</span>
              <h2 className="text-3xl font-display font-bold text-foreground mt-2 mb-6">
                {language === 'ar' ? 'قصتنا' : 'Crafting Unforgettable Egyptian Adventures Since 2014'}
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Founded in 2014, Pyramids Travel Agency was born from a deep love for Egypt's rich history, vibrant culture, and breathtaking landscapes. What started as a small family business in Cairo has grown into one of Egypt's most trusted travel agencies.
                </p>
                <p>
                  Our team of expert Egyptologists, local guides, and travel specialists work together to create immersive journeys that go beyond the typical tourist experience. We believe travel should transform, inspire, and connect people with the soul of a destination.
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-xl overflow-hidden shadow-card-hover"
            >
              <img src={images.heroPyramids} alt="Pyramids" className="w-full h-80 object-cover" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-4">
          <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-accent text-sm tracking-[0.2em] uppercase font-medium">Our Values</span>
            <h2 className="text-3xl font-display font-bold text-foreground mt-2">What Drives Us</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-8 rounded-xl shadow-card text-center"
              >
                <div className="w-14 h-14 bg-gradient-gold rounded-xl flex items-center justify-center mx-auto mb-4">
                  <v.icon className="text-primary" size={22} />
                </div>
                <h3 className="font-display font-bold text-card-foreground mb-2">
                  {language === 'ar' ? v.titleAr : v.titleEn}
                </h3>
                <p className="text-sm text-muted-foreground">{language === 'ar' ? v.descAr : v.descEn}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="text-4xl md:text-5xl font-display font-bold text-gold mb-2">{stat.value}</div>
                <div className="text-primary-foreground/70 text-sm">{language === 'ar' ? stat.labelAr : stat.labelEn}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-background text-center">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-display font-bold text-foreground mb-6">
            {language === 'ar' ? 'مستعد للسفر؟' : 'Ready to Travel?'}
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto mb-8">
            {language === 'ar' ? 'تواصل معنا اليوم ودعنا نخطط لرحلتك المثالية' : 'Contact us today and let us plan your perfect Egyptian adventure.'}
          </p>
          <Link
            to="/contact"
            className="inline-flex px-8 py-4 bg-gradient-gold text-primary font-bold rounded-full text-lg hover:shadow-gold transition-all duration-300 hover:scale-105"
          >
            {language === 'ar' ? 'تواصل معنا' : 'Get In Touch'}
          </Link>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
