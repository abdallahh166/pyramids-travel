using System;

namespace PyramidsTravel.Domain.Entities
{
    public class AuditLog : BaseEntity
    {
        public int? UserId { get; set; }
        public string Action { get; set; } = string.Empty; // Create, Update, Delete, Login, etc.
        public string EntityType { get; set; } = string.Empty; // Package, Inquiry, User, etc.
        public int? EntityId { get; set; }
        public string? OldValues { get; set; } // JSON string
        public string? NewValues { get; set; } // JSON string
        public string? IpAddress { get; set; }
        public string? UserAgent { get; set; }

        // Navigation Properties
        public virtual User? User { get; set; }
    }
}
