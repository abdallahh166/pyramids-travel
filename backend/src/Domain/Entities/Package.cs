using System;
using System.Collections.Generic;

namespace PyramidsTravel.Domain.Entities
{
    public class Package : BaseEntity
    {
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string DescriptionAr { get; set; } = string.Empty;
        public string DescriptionEn { get; set; } = string.Empty;

        // Pricing
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public string Currency { get; set; } = "USD";

        // Duration
        public int DurationDays { get; set; }
        public int DurationNights { get; set; }

        // Details (JSON strings)
        public string? IncludesAr { get; set; }
        public string? IncludesEn { get; set; }
        public string? ExcludesAr { get; set; }
        public string? ExcludesEn { get; set; }
        public string? ItineraryAr { get; set; }
        public string? ItineraryEn { get; set; }

        // Metadata
        public string? MainImageUrl { get; set; }
        public int? MaxPersons { get; set; }
        public int MinPersons { get; set; } = 1;
        public string? DifficultyLevel { get; set; }
        public string? PackageType { get; set; }

        // SEO
        public string? SlugAr { get; set; }
        public string? SlugEn { get; set; }
        public string? MetaTitleAr { get; set; }
        public string? MetaTitleEn { get; set; }
        public string? MetaDescriptionAr { get; set; }
        public string? MetaDescriptionEn { get; set; }

        // Status
        public bool IsActive { get; set; } = true;
        public bool IsFeatured { get; set; } = false;
        public bool IsDeleted { get; set; } = false;  // Soft delete (FR-001.3)
        public int DisplayOrder { get; set; } = 0;
        public int ViewCount { get; set; } = 0;

        // Navigation Properties
        public virtual ICollection<PackageImage> Images { get; set; } = new List<PackageImage>();
        public virtual ICollection<PackageDestination> PackageDestinations { get; set; } = new List<PackageDestination>();
        public virtual ICollection<Inquiry> Inquiries { get; set; } = new List<Inquiry>();

        // Business Logic
        public decimal GetDiscountPercentage()
        {
            if (OriginalPrice.HasValue && OriginalPrice.Value > Price)
            {
                return Math.Round(((OriginalPrice.Value - Price) / OriginalPrice.Value) * 100, 0);
            }
            return 0;
        }

        public bool HasDiscount => OriginalPrice.HasValue && OriginalPrice.Value > Price;
    }
}
