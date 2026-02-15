using System.Collections.Generic;

namespace PyramidsTravel.Domain.Entities
{
    public class Destination : BaseEntity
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

        // Navigation Properties
        public virtual ICollection<PackageDestination> PackageDestinations { get; set; } = new List<PackageDestination>();
    }
}
