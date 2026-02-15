namespace PyramidsTravel.Domain.Entities
{
    public class PackageImage : BaseEntity
    {
        public int PackageId { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string? AltTextAr { get; set; }
        public string? AltTextEn { get; set; }
        public int DisplayOrder { get; set; } = 0;

        // Navigation Properties
        public virtual Package Package { get; set; } = null!;
    }
}
