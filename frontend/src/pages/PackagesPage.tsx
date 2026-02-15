import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { FaSearch, FaTimes } from 'react-icons/fa';
import { useUIStore } from '@/store/uiStore';
import PackageCard from '@/components/packages/PackageCard';
import { images } from '@/utils/images';
import { packageService } from '@/services/packageService';

const packageTypes = ['All', 'Cultural', 'Adventure', 'Beach', 'Family'];
const durationFilters: Record<string, { minDays?: number; maxDays?: number }> = {
  'All': {},
  '1-3 Days': { minDays: 1, maxDays: 3 },
  '4-7 Days': { minDays: 4, maxDays: 7 },
  '8+ Days': { minDays: 8 },
};

const PackagesPage = () => {
  const { language } = useUIStore();
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedDuration, setSelectedDuration] = useState('All');
  const [page, setPage] = useState(1);

  const durationParams = durationFilters[selectedDuration] || {};

  const { data, isLoading, isError } = useQuery({
    queryKey: ['packages', page, search, selectedType, selectedDuration],
    queryFn: () => packageService.getAll({
      page,
      pageSize: 12,
      searchTerm: search || undefined,
      packageType: selectedType !== 'All' ? selectedType : undefined,
      ...durationParams,
    }),
  });

  useEffect(() => {
    if (isError) toast.error('Failed to load packages');
  }, [isError]);

  const resetFilters = () => {
    setSearch('');
    setSelectedType('All');
    setSelectedDuration('All');
    setPage(1);
  };

  const packages = data?.items || [];
  const totalCount = data?.totalCount ?? 0;

  return (
    <main>
      {/* Hero */}
      <section className="relative h-64 md:h-80 flex items-end overflow-hidden">
        <img src={images.luxorTemple} alt="Luxor Temple" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-primary/60" />
        <div className="relative z-10 container mx-auto px-4 pb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-gold-light text-sm tracking-widest uppercase mb-2">
              {language === 'ar' ? 'الرئيسية / الباقات' : 'Home / Packages'}
            </p>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-primary-foreground">
              {language === 'ar' ? 'باقاتنا السياحية' : 'Our Travel Packages'}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 bg-card border-b border-border sticky top-20 z-30 backdrop-blur-md bg-card/95">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 max-w-md w-full">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
              <input
                type="text"
                placeholder={language === 'ar' ? 'ابحث عن باقة...' : 'Search packages...'}
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
              />
              {search && (
                <button onClick={() => { setSearch(''); setPage(1); }} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <FaTimes size={12} />
                </button>
              )}
            </div>

            {/* Type filters */}
            <div className="flex gap-2 flex-wrap">
              {packageTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => { setSelectedType(type); setPage(1); }}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedType === type
                      ? 'bg-gradient-gold text-primary shadow-gold'
                      : 'bg-secondary text-secondary-foreground hover:bg-accent/20'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Duration filter */}
            <select
              value={selectedDuration}
              onChange={(e) => { setSelectedDuration(e.target.value); setPage(1); }}
              className="px-4 py-2.5 rounded-full border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            >
              {Object.keys(durationFilters).map(d => (
                <option key={d} value={d}>{d === 'All' ? 'All Durations' : d}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-card rounded-xl shadow-card h-80 animate-pulse" />
              ))}
            </div>
          ) : packages.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground mb-6">
                {totalCount} {language === 'ar' ? 'باقة' : 'packages'} found
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {packages.map((pkg, i) => (
                  <PackageCard key={pkg.id} pkg={pkg} index={i} />
                ))}
              </div>

              {data && data.totalPages > 1 && (
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
                  <button
                    disabled={!data.hasPrevious}
                    onClick={() => setPage(p => p - 1)}
                    className="px-4 py-2 rounded-lg border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-muted-foreground">
                    Page {data.page} of {data.totalPages}
                  </span>
                  <button
                    disabled={!data.hasNext}
                    onClick={() => setPage(p => p + 1)}
                    className="px-4 py-2 rounded-lg border border-border hover:bg-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-xl text-muted-foreground mb-4">
                {language === 'ar' ? 'لا توجد باقات تطابق معايير البحث' : 'No packages match your criteria'}
              </p>
              <button
                onClick={resetFilters}
                className="px-6 py-3 bg-gradient-gold text-primary font-semibold rounded-full hover:shadow-gold transition-all"
              >
                {language === 'ar' ? 'إعادة تعيين الفلاتر' : 'Reset Filters'}
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default PackagesPage;
