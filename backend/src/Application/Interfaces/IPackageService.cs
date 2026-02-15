using System.Collections.Generic;
using System.Threading.Tasks;
using PyramidsTravel.Application.DTOs;

namespace PyramidsTravel.Application.Interfaces
{
    public interface IPackageService
    {
        Task<PackageDetailDto?> GetPackageByIdAsync(int id);
        Task<PackageDetailDto?> GetPackageBySlugAsync(string slug, string language = "en");
        Task<PagedResult<PackageListDto>> GetPackagesAsync(PackageSearchParams searchParams);
        Task<IEnumerable<PackageListDto>> GetFeaturedPackagesAsync(int count = 6);
        Task<PackageDetailDto> CreatePackageAsync(CreateUpdatePackageDto dto);
        Task<PackageDetailDto?> UpdatePackageAsync(int id, CreateUpdatePackageDto dto);
        Task<bool> DeletePackageAsync(int id);
        Task<bool> TogglePackageActiveAsync(int id);
        Task<bool> TogglePackageFeaturedAsync(int id);
        Task IncrementViewCountAsync(int id);
    }

    public class PackageSearchParams
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 12;
        public string? SearchTerm { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public int? MinDays { get; set; }
        public int? MaxDays { get; set; }
        public string? PackageType { get; set; }
        public bool? IsFeatured { get; set; }
        public string SortBy { get; set; } = "featured";
        /// <summary>When true (admin only), includes inactive packages. Ignored for non-admin callers.</summary>
        public bool? IncludeInactive { get; set; }
    }
}
