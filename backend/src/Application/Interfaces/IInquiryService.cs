using System.Collections.Generic;
using System.Threading.Tasks;
using PyramidsTravel.Application.DTOs;

namespace PyramidsTravel.Application.Interfaces
{
    public interface IInquiryService
    {
        // Public endpoints
        Task<InquiryDto> CreateInquiryAsync(CreateInquiryDto dto);
        
        // Admin endpoints
        Task<PagedResult<InquiryListDto>> GetInquiriesAsync(InquirySearchParams searchParams);
        Task<InquiryDto?> GetInquiryByIdAsync(int id);
        Task<InquiryDto?> UpdateInquiryStatusAsync(int id, UpdateInquiryStatusDto dto);
        Task<InquiryDto?> UpdateInquiryPriorityAsync(int id, UpdateInquiryPriorityDto dto);
        Task<InquiryDto?> AssignInquiryAsync(int id, AssignInquiryDto dto);
        Task<InquiryDto?> AddInquiryNotesAsync(int id, AddInquiryNotesDto dto);
        Task<InquiryDto?> RespondToInquiryAsync(int id, RespondToInquiryDto dto);
        Task<bool> DeleteInquiryAsync(int id);
        
        // Statistics
        Task<InquiryStatisticsDto> GetInquiryStatisticsAsync();
    }

    public class InquiryStatisticsDto
    {
        public int TotalInquiries { get; set; }
        public int NewInquiries { get; set; }
        public int InProgressInquiries { get; set; }
        public int RespondedInquiries { get; set; }
        public int ClosedInquiries { get; set; }
        public int HighPriorityInquiries { get; set; }
        public int UrgentInquiries { get; set; }
    }
}
