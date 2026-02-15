using System.Collections.Generic;
using System.Threading.Tasks;
using PyramidsTravel.Domain.Entities;

namespace PyramidsTravel.Domain.Interfaces
{
    public interface IPackageRepository : IRepository<Package>
    {
        Task<Package?> GetByIdWithDeletedAsync(int id);  // Bypass soft-delete filter for admin operations
        Task<IEnumerable<Package>> GetActivePackagesAsync();
        Task<IEnumerable<Package>> GetFeaturedPackagesAsync(int count = 6);
        Task<Package?> GetBySlugAsync(string slug, string language = "en");
        Task<IEnumerable<Package>> GetPackagesByDestinationAsync(int destinationId);
        Task IncrementViewCountAsync(int packageId);
        Task<(IEnumerable<Package> Items, int TotalCount)> GetPagedPackagesAsync(
            int page,
            int pageSize,
            string? searchTerm = null,
            decimal? minPrice = null,
            decimal? maxPrice = null,
            int? minDays = null,
            int? maxDays = null,
            string? packageType = null,
            bool? isFeatured = null,
            bool activeOnly = true
        );
    }
}
