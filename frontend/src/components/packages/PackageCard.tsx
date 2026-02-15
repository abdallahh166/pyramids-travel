import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaClock, FaMoon, FaMapMarkerAlt, FaTag } from 'react-icons/fa';
import type { Package } from '@/types/package.types';
import { packageImages } from '@/utils/images';
import { useUIStore } from '@/store/uiStore';

interface PackageCardProps {
  pkg: Package;
  index?: number;
}

const PackageCard = ({ pkg, index = 0 }: PackageCardProps) => {
  const { language } = useUIStore();
  const title = language === 'ar' ? pkg.titleAr : pkg.titleEn;
  const image = pkg.mainImageUrl || packageImages[pkg.slugEn] || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -8 }}
      className="group relative bg-card rounded-xl shadow-card overflow-hidden hover:shadow-card-hover transition-all duration-300"
    >
      {/* Featured Badge */}
      {pkg.isFeatured && (
        <div className="absolute top-4 left-4 z-10 bg-gradient-gold text-primary px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-gold">
          <FaTag size={10} />
          Featured
        </div>
      )}

      {/* Discount Badge */}
      {(pkg.discountPercentage || 0) > 0 && (
        <div className="absolute top-4 right-4 z-10 bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm font-bold">
          -{pkg.discountPercentage}%
        </div>
      )}

      {/* Image */}
      <Link to={`/packages/${pkg.slugEn}`} className="block relative overflow-hidden aspect-[4/3]">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </Link>

      {/* Content */}
      <div className="p-5">
        {pkg.packageType && (
          <span className="inline-block text-xs font-semibold text-ocean bg-ocean/10 px-3 py-1 rounded-full mb-2">
            {pkg.packageType}
          </span>
        )}

        <Link to={`/packages/${pkg.slugEn}`}>
          <h3 className="text-lg font-display font-bold text-card-foreground mb-2 line-clamp-2 group-hover:text-accent transition-colors min-h-[3rem]">
            {title}
          </h3>
        </Link>

        {pkg.destinationNames?.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <FaMapMarkerAlt className="text-accent flex-shrink-0" size={12} />
            <span className="line-clamp-1">
              {pkg.destinationNames.slice(0, 3).join(', ')}
              {pkg.destinationNames.length > 3 && ` +${pkg.destinationNames.length - 3}`}
            </span>
          </div>
        )}

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 pb-4 border-b border-border">
          <div className="flex items-center gap-1">
            <FaClock className="text-accent" size={12} />
            <span>{pkg.durationDays} Days</span>
          </div>
          <div className="flex items-center gap-1">
            <FaMoon className="text-accent" size={12} />
            <span>{pkg.durationNights} Nights</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            {pkg.originalPrice != null && pkg.originalPrice > pkg.price && (
              <div className="text-sm text-muted-foreground line-through">
                {pkg.currency} {pkg.originalPrice.toLocaleString()}
              </div>
            )}
            <div className="text-2xl font-bold text-accent">
              {pkg.currency} {pkg.price.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">per person</div>
          </div>

          <Link
            to={`/packages/${pkg.slugEn}`}
            className="px-5 py-2.5 bg-gradient-gold text-primary rounded-lg font-semibold text-sm hover:shadow-gold transition-all duration-300 hover:scale-105"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default PackageCard;
