using System;
using System.Collections.Generic;

namespace PyramidsTravel.Application.DTOs
{
    // List DTO (for browsing)
    public class PackageListDto
    {
        public int Id { get; set; }
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public string Currency { get; set; } = "USD";
        public int DurationDays { get; set; }
        public int DurationNights { get; set; }
        public string? MainImageUrl { get; set; }
        public bool IsFeatured { get; set; }
        public decimal DiscountPercentage { get; set; }
        public string? PackageType { get; set; }
        public string SlugEn { get; set; } = string.Empty;
        public string SlugAr { get; set; } = string.Empty;
        public List<string> DestinationNames { get; set; } = new();
        public int ViewCount { get; set; }
    }

    // Detail DTO (for viewing single package)
    public class PackageDetailDto
    {
        public int Id { get; set; }
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string DescriptionAr { get; set; } = string.Empty;
        public string DescriptionEn { get; set; } = string.Empty;
        
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public string Currency { get; set; } = "USD";
        public decimal DiscountPercentage { get; set; }
        
        public int DurationDays { get; set; }
        public int DurationNights { get; set; }
        
        public List<string> IncludesAr { get; set; } = new();
        public List<string> IncludesEn { get; set; } = new();
        public List<string> ExcludesAr { get; set; } = new();
        public List<string> ExcludesEn { get; set; } = new();
        public List<ItineraryDayDto> ItineraryAr { get; set; } = new();
        public List<ItineraryDayDto> ItineraryEn { get; set; } = new();
        
        public string? MainImageUrl { get; set; }
        public int? MaxPersons { get; set; }
        public int MinPersons { get; set; }
        public string? DifficultyLevel { get; set; }
        public string? PackageType { get; set; }
        
        public string MetaTitleAr { get; set; } = string.Empty;
        public string MetaTitleEn { get; set; } = string.Empty;
        public string MetaDescriptionAr { get; set; } = string.Empty;
        public string MetaDescriptionEn { get; set; } = string.Empty;
        
        public List<PackageImageDto> Images { get; set; } = new();
        public List<DestinationDto> Destinations { get; set; } = new();
        
        public int ViewCount { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    // Create/Update DTO
    public class CreateUpdatePackageDto
    {
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string DescriptionAr { get; set; } = string.Empty;
        public string DescriptionEn { get; set; } = string.Empty;
        
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public string Currency { get; set; } = "USD";
        
        public int DurationDays { get; set; }
        public int DurationNights { get; set; }
        
        public List<string>? IncludesAr { get; set; }
        public List<string>? IncludesEn { get; set; }
        public List<string>? ExcludesAr { get; set; }
        public List<string>? ExcludesEn { get; set; }
        public List<ItineraryDayDto>? ItineraryAr { get; set; }
        public List<ItineraryDayDto>? ItineraryEn { get; set; }
        
        public string? MainImageUrl { get; set; }
        public int? MaxPersons { get; set; }
        public int MinPersons { get; set; } = 1;
        public string? DifficultyLevel { get; set; }
        public string? PackageType { get; set; }
        
        public string? MetaTitleAr { get; set; }
        public string? MetaTitleEn { get; set; }
        public string? MetaDescriptionAr { get; set; }
        public string? MetaDescriptionEn { get; set; }
        
        public bool IsActive { get; set; } = true;
        public bool IsFeatured { get; set; } = false;
        public int DisplayOrder { get; set; } = 0;
        
        public List<int> DestinationIds { get; set; } = new();
        public List<PackageImageDto>? Images { get; set; }
    }

    public class ItineraryDayDto
    {
        public int DayNumber { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public List<string> Activities { get; set; } = new();
        public string? ImageUrl { get; set; }
    }

    public class PackageImageDto
    {
        public int? Id { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string? AltTextAr { get; set; }
        public string? AltTextEn { get; set; }
        public int DisplayOrder { get; set; }
    }

    public class DestinationDto
    {
        public int Id { get; set; }
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public string Country { get; set; } = string.Empty;
        public string? City { get; set; }
        public string? ImageUrl { get; set; }
        public int DisplayOrder { get; set; }
    }

    // Paged result wrapper
    public class PagedResult<T>
    {
        public List<T> Items { get; set; } = new();
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalCount { get; set; }
        public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
        public bool HasPrevious => Page > 1;
        public bool HasNext => Page < TotalPages;
    }

    // API Response wrapper
    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public T? Data { get; set; }
        public List<string> Errors { get; set; } = new();
        /// <summary>Field-level validation errors (camelCase keys). Used when validation fails.</summary>
        public Dictionary<string, string[]>? ValidationErrors { get; set; }

        public static ApiResponse<T> SuccessResult(T data, string message = "Success")
        {
            return new ApiResponse<T>
            {
                Success = true,
                Message = message,
                Data = data
            };
        }

        public static ApiResponse<T> ErrorResult(string message, List<string>? errors = null, Dictionary<string, string[]>? validationErrors = null)
        {
            return new ApiResponse<T>
            {
                Success = false,
                Message = message,
                Errors = errors ?? new List<string>(),
                ValidationErrors = validationErrors
            };
        }
    }
}
