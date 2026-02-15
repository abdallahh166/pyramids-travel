import { Link } from 'react-router-dom';
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube, FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import { useUIStore } from '@/store/uiStore';
import { COMPANY_INFO } from '@/utils/constants';

const Footer = () => {
  const { language } = useUIStore();

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🏛️</span>
              <div>
                <h3 className="text-lg font-display font-bold">Pyramids</h3>
                <p className="text-xs tracking-widest uppercase text-gold-light">Travel Agency</p>
              </div>
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed mb-6">
              {language === 'ar'
                ? 'اكتشف عجائب مصر القديمة مع وكالة بيراميدز للسفر. نقدم أفضل تجارب السفر منذ أكثر من 10 سنوات.'
                : 'Discover the wonders of ancient Egypt with Pyramids Travel Agency. We\'ve been crafting unforgettable travel experiences for over 10 years.'}
            </p>
            <div className="flex gap-3">
              {[FaFacebook, FaInstagram, FaTwitter, FaYoutube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-gold hover:text-primary transition-all duration-200"
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-lg mb-4 text-gold-light">
              {language === 'ar' ? 'روابط سريعة' : 'Quick Links'}
            </h4>
            <ul className="space-y-2">
              {[
                { to: '/', en: 'Home', ar: 'الرئيسية' },
                { to: '/packages', en: 'Packages', ar: 'الباقات' },
                { to: '/destinations', en: 'Destinations', ar: 'الوجهات' },
                { to: '/about', en: 'About Us', ar: 'من نحن' },
                { to: '/contact', en: 'Contact', ar: 'اتصل بنا' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-primary-foreground/70 hover:text-gold transition-colors">
                    {language === 'ar' ? link.ar : link.en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Package Types */}
          <div>
            <h4 className="font-display font-bold text-lg mb-4 text-gold-light">
              {language === 'ar' ? 'أنواع الباقات' : 'Package Types'}
            </h4>
            <ul className="space-y-2">
              {['Cultural', 'Adventure', 'Beach', 'Family', 'Luxury'].map((type) => (
                <li key={type}>
                  <Link to={`/packages?type=${type}`} className="text-sm text-primary-foreground/70 hover:text-gold transition-colors">
                    {type}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-display font-bold text-lg mb-4 text-gold-light">
              {language === 'ar' ? 'تواصل معنا' : 'Contact Us'}
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-primary-foreground/70">
                <FaMapMarkerAlt className="text-gold mt-0.5 flex-shrink-0" />
                <span>{language === 'ar' ? COMPANY_INFO.addressAr : COMPANY_INFO.address}</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-primary-foreground/70">
                <FaPhone className="text-gold flex-shrink-0" />
                <a href={`tel:${COMPANY_INFO.phone}`} className="hover:text-gold transition-colors">{COMPANY_INFO.phone}</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-primary-foreground/70">
                <FaEnvelope className="text-gold flex-shrink-0" />
                <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-gold transition-colors">{COMPANY_INFO.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-primary-foreground/50">
            © {new Date().getFullYear()} Pyramids Travel Agency. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-primary-foreground/50">
            <a href="#" className="hover:text-gold transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gold transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
