import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBars, FaTimes, FaGlobe } from 'react-icons/fa';
import { useUIStore } from '@/store/uiStore';

const navLinks = [
  { path: '/', labelEn: 'Home', labelAr: 'الرئيسية' },
  { path: '/packages', labelEn: 'Packages', labelAr: 'الباقات' },
  { path: '/destinations', labelEn: 'Destinations', labelAr: 'الوجهات' },
  { path: '/about', labelEn: 'About', labelAr: 'من نحن' },
  { path: '/contact', labelEn: 'Contact', labelAr: 'اتصل بنا' },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const { language, setLanguage, mobileMenuOpen, setMobileMenuOpen } = useUIStore();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, setMobileMenuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-card/95 backdrop-blur-md shadow-card'
          : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🏛️</span>
            <div>
              <h1 className={`text-lg font-display font-bold leading-tight ${
                scrolled ? 'text-foreground' : 'text-primary-foreground'
              }`}>
                Pyramids
              </h1>
              <p className={`text-xs tracking-widest uppercase ${
                scrolled ? 'text-accent' : 'text-gold-light'
              }`}>
                Travel Agency
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors duration-200 relative group ${
                  location.pathname === link.path
                    ? scrolled ? 'text-accent' : 'text-gold'
                    : scrolled ? 'text-foreground hover:text-accent' : 'text-primary-foreground/90 hover:text-primary-foreground'
                }`}
              >
                {language === 'ar' ? link.labelAr : link.labelEn}
                <span className={`absolute -bottom-1 left-0 h-0.5 bg-gradient-gold transition-all duration-300 ${
                  location.pathname === link.path ? 'w-full' : 'w-0 group-hover:w-full'
                }`} />
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                scrolled
                  ? 'bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground'
                  : 'bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20'
              }`}
            >
              <FaGlobe size={12} />
              {language === 'en' ? 'عربي' : 'EN'}
            </button>

            <Link
              to="/packages"
              className="hidden md:inline-flex items-center px-5 py-2 bg-gradient-gold text-primary font-semibold text-sm rounded-full hover:shadow-gold transition-all duration-300 hover:scale-105"
            >
              {language === 'ar' ? 'احجز الآن' : 'Book Now'}
            </Link>

            {/* Mobile menu toggle */}
            <button
              className="lg:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <FaTimes className={scrolled ? 'text-foreground' : 'text-primary-foreground'} size={20} />
              ) : (
                <FaBars className={scrolled ? 'text-foreground' : 'text-primary-foreground'} size={20} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-card border-t border-border overflow-hidden"
          >
            <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === link.path
                      ? 'bg-secondary text-accent'
                      : 'text-foreground hover:bg-secondary'
                  }`}
                >
                  {language === 'ar' ? link.labelAr : link.labelEn}
                </Link>
              ))}
              <Link
                to="/packages"
                className="mt-2 text-center px-5 py-3 bg-gradient-gold text-primary font-semibold text-sm rounded-lg"
              >
                {language === 'ar' ? 'احجز الآن' : 'Book Now'}
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
