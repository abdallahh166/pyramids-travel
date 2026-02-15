using System.Collections.Generic;

namespace PyramidsTravel.Application.DTOs
{
    public class CreateUpdateDestinationDto
    {
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public string Country { get; set; } = string.Empty;
        public string? City { get; set; }
        public string? ImageUrl { get; set; }
        public bool IsActive { get; set; } = true;
        public int DisplayOrder { get; set; } = 0;
    }

    // DestinationDto already exists in PackageDtos.cs, but we'll reference it here
    // DestinationDto includes: Id, NameAr, NameEn, DescriptionAr, DescriptionEn, Country, City, ImageUrl, DisplayOrder
}
