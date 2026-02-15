using System;
using System.Collections.Generic;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Domain.Enums;

namespace PyramidsTravel.Application.DTOs
{
    public class CreateInquiryDto
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string? Country { get; set; }
        public int? PackageId { get; set; }
        public string? Subject { get; set; }
        public string Message { get; set; } = string.Empty;
        public DateTime? TravelDate { get; set; }
        public int? NumberOfPersons { get; set; }
    }

    public class InquiryDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string? Country { get; set; }
        public int? PackageId { get; set; }
        public string? PackageTitleEn { get; set; }
        public string? PackageTitleAr { get; set; }
        public string? Subject { get; set; }
        public string Message { get; set; } = string.Empty;
        public DateTime? TravelDate { get; set; }
        public int? NumberOfPersons { get; set; }
        public InquiryStatus Status { get; set; }
        public InquiryPriority Priority { get; set; }
        public int? AssignedToUserId { get; set; }
        public string? AssignedToName { get; set; }
        public string? AdminNotes { get; set; }
        public string? ResponseMessage { get; set; }
        public DateTime? RespondedAt { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class InquiryListDto
    {
        public int Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public int? PackageId { get; set; }
        public string? PackageTitleEn { get; set; }
        public string? Subject { get; set; }
        public InquiryStatus Status { get; set; }
        public InquiryPriority Priority { get; set; }
        public int? AssignedToUserId { get; set; }
        public string? AssignedToName { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class UpdateInquiryStatusDto
    {
        public InquiryStatus Status { get; set; }
    }

    public class UpdateInquiryPriorityDto
    {
        public InquiryPriority Priority { get; set; }
    }

    public class AssignInquiryDto
    {
        public int? AssignedToUserId { get; set; }
    }

    public class AddInquiryNotesDto
    {
        public string AdminNotes { get; set; } = string.Empty;
    }

    public class RespondToInquiryDto
    {
        public string ResponseMessage { get; set; } = string.Empty;
    }

    public class InquirySearchParams
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 20;
        public InquiryStatus? Status { get; set; }
        public InquiryPriority? Priority { get; set; }
        public int? AssignedToUserId { get; set; }
        public int? PackageId { get; set; }
        public string? SearchTerm { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }
}
