using System;
using PyramidsTravel.Domain.Enums;

namespace PyramidsTravel.Domain.Entities
{
    public class Inquiry : BaseEntity
    {
        // Customer Info
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string? Country { get; set; }

        // Inquiry Details
        public int? PackageId { get; set; }
        public string? Subject { get; set; }
        public string Message { get; set; } = string.Empty;

        // Travel Details
        public DateTime? TravelDate { get; set; }
        public int? NumberOfPersons { get; set; }

        // Status
        public InquiryStatus Status { get; set; } = InquiryStatus.New;
        public InquiryPriority Priority { get; set; } = InquiryPriority.Normal;
        public int? AssignedToUserId { get; set; }

        // Response
        public string? AdminNotes { get; set; }
        public string? ResponseMessage { get; set; }
        public DateTime? RespondedAt { get; set; }

        // Navigation Properties
        public virtual Package? Package { get; set; }
        public virtual User? AssignedTo { get; set; }
    }
}
