namespace PyramidsTravel.Domain.Entities
{
    public class SystemSettings : BaseEntity
    {
        public string SettingKey { get; set; } = string.Empty;
        public string SettingValue { get; set; } = string.Empty;
        public string SettingType { get; set; } = "String"; // String, Number, Boolean, JSON
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
    }
}
