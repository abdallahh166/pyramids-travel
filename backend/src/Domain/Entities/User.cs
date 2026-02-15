using System;
using System.Collections.Generic;
using PyramidsTravel.Domain.Enums;

namespace PyramidsTravel.Domain.Entities
{
    public class User : BaseEntity
    {
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public UserRole Role { get; set; } = UserRole.Admin;
        public bool IsActive { get; set; } = true;
        public DateTime? LastLoginAt { get; set; }

        // Navigation Properties
        public virtual ICollection<Inquiry> AssignedInquiries { get; set; } = new List<Inquiry>();
    }
}
