using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PyramidsTravel.Domain.Entities;
using PyramidsTravel.Domain.Interfaces;
using PyramidsTravel.Infrastructure.Data;

namespace PyramidsTravel.Infrastructure.Repositories
{
    public class PackageRepository : Repository<Package>, IPackageRepository
    {
        public PackageRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Package>> GetActivePackagesAsync()
        {
            return await _dbSet
                .Include(p => p.Images)
                .Include(p => p.PackageDestinations)
                    .ThenInclude(pd => pd.Destination)
                .Where(p => p.IsActive)
                .OrderBy(p => p.DisplayOrder)
                .ToListAsync();
        }

        public async Task<IEnumerable<Package>> GetFeaturedPackagesAsync(int count = 6)
        {
            return await _dbSet
                .Include(p => p.Images)
                .Include(p => p.PackageDestinations)
                    .ThenInclude(pd => pd.Destination)
                .Where(p => p.IsActive && p.IsFeatured)
                .OrderBy(p => p.DisplayOrder)
                .Take(count)
                .ToListAsync();
        }

        public async Task<Package?> GetBySlugAsync(string slug, string language = "en")
        {
            var query = _dbSet
                .Include(p => p.Images)
                .Include(p => p.PackageDestinations)
                    .ThenInclude(pd => pd.Destination)
                .AsQueryable();

            if (language == "ar")
                return await query.FirstOrDefaultAsync(p => p.SlugAr == slug);
            else
                return await query.FirstOrDefaultAsync(p => p.SlugEn == slug);
        }

        public async Task<IEnumerable<Package>> GetPackagesByDestinationAsync(int destinationId)
        {
            return await _dbSet
                .Include(p => p.Images)
                .Include(p => p.PackageDestinations)
                    .ThenInclude(pd => pd.Destination)
                .Where(p => p.IsActive && p.PackageDestinations.Any(pd => pd.DestinationId == destinationId))
                .ToListAsync();
        }

        public async Task IncrementViewCountAsync(int packageId)
        {
            var package = await _dbSet.FindAsync(packageId);
            if (package != null)
            {
                package.ViewCount++;
                await _context.SaveChangesAsync();
            }
        }

        public async Task<(IEnumerable<Package> Items, int TotalCount)> GetPagedPackagesAsync(
            int page,
            int pageSize,
            string? searchTerm = null,
            decimal? minPrice = null,
            decimal? maxPrice = null,
            int? minDays = null,
            int? maxDays = null,
            string? packageType = null,
            bool? isFeatured = null,
            bool activeOnly = true)
        {
            var query = _dbSet
                .Include(p => p.Images)
                .Include(p => p.PackageDestinations)
                    .ThenInclude(pd => pd.Destination)
                .AsQueryable();

            // Filter by active status
            if (activeOnly)
                query = query.Where(p => p.IsActive);

            // Search by title
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                query = query.Where(p =>
                    p.TitleEn.Contains(searchTerm) ||
                    p.TitleAr.Contains(searchTerm) ||
                    p.DescriptionEn.Contains(searchTerm) ||
                    p.DescriptionAr.Contains(searchTerm));
            }

            // Filter by price range
            if (minPrice.HasValue)
                query = query.Where(p => p.Price >= minPrice.Value);
            if (maxPrice.HasValue)
                query = query.Where(p => p.Price <= maxPrice.Value);

            // Filter by duration
            if (minDays.HasValue)
                query = query.Where(p => p.DurationDays >= minDays.Value);
            if (maxDays.HasValue)
                query = query.Where(p => p.DurationDays <= maxDays.Value);

            // Filter by package type
            if (!string.IsNullOrWhiteSpace(packageType))
                query = query.Where(p => p.PackageType == packageType);

            // Filter by featured
            if (isFeatured.HasValue)
                query = query.Where(p => p.IsFeatured == isFeatured.Value);

            // Get total count
            var totalCount = await query.CountAsync();

            // Apply pagination
            var items = await query
                .OrderByDescending(p => p.IsFeatured)
                .ThenBy(p => p.DisplayOrder)
                .ThenByDescending(p => p.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public override async Task<Package?> GetByIdAsync(int id)
        {
            return await _dbSet
                .Include(p => p.Images)
                .Include(p => p.PackageDestinations)
                    .ThenInclude(pd => pd.Destination)
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task<Package?> GetByIdWithDeletedAsync(int id)
        {
            return await _dbSet
                .IgnoreQueryFilters()  // Bypass soft-delete filter
                .Include(p => p.Images)
                .Include(p => p.PackageDestinations)
                    .ThenInclude(pd => pd.Destination)
                .FirstOrDefaultAsync(p => p.Id == id);
        }
    }
}
