namespace PyramidsTravel.Domain.Entities
{
    public class PackageDestination
    {
        public int Id { get; set; }
        public int PackageId { get; set; }
        public int DestinationId { get; set; }
        public int VisitOrder { get; set; } = 0;

        // Navigation Properties
        public virtual Package Package { get; set; } = null!;
        public virtual Destination Destination { get; set; } = null!;
    }
}
