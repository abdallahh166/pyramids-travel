const PackageCardSkeleton = () => {
  return (
    <div className="bg-card rounded-xl shadow-card overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-muted" />
      <div className="p-5">
        <div className="h-4 bg-muted rounded w-20 mb-3" />
        <div className="h-6 bg-muted rounded w-full mb-2" />
        <div className="h-6 bg-muted rounded w-3/4 mb-3" />
        <div className="h-4 bg-muted rounded w-full mb-4" />
        <div className="flex gap-4 mb-4 pb-4 border-b border-border">
          <div className="h-4 bg-muted rounded w-20" />
          <div className="h-4 bg-muted rounded w-20" />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="h-8 bg-muted rounded w-24 mb-1" />
            <div className="h-3 bg-muted rounded w-16" />
          </div>
          <div className="h-10 bg-muted rounded w-28" />
        </div>
      </div>
    </div>
  );
};

export default PackageCardSkeleton;
