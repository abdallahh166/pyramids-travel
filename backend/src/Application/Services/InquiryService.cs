using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.Extensions.Logging;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;
using PyramidsTravel.Domain.Entities;
using PyramidsTravel.Domain.Enums;
using PyramidsTravel.Domain.Interfaces;

namespace PyramidsTravel.Application.Services
{
    public class InquiryService : IInquiryService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly ILogger<InquiryService> _logger;

        public InquiryService(
            IUnitOfWork unitOfWork,
            IMapper mapper,
            ILogger<InquiryService> logger)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _logger = logger;
        }

        public async Task<InquiryDto> CreateInquiryAsync(CreateInquiryDto dto)
        {
            var inquiry = _mapper.Map<Inquiry>(dto);
            inquiry.CreatedAt = DateTime.UtcNow;
            inquiry.Status = InquiryStatus.New;
            inquiry.Priority = InquiryPriority.Normal;

            await _unitOfWork.Inquiries.AddAsync(inquiry);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogInformation("New inquiry created: {InquiryId} from {Email}", inquiry.Id, inquiry.Email);

            // Reload with related data - need to get from DB with includes
            var createdInquiry = await _unitOfWork.Inquiries.GetByIdAsync(inquiry.Id);
            return _mapper.Map<InquiryDto>(createdInquiry!);
        }

        public async Task<PagedResult<InquiryListDto>> GetInquiriesAsync(InquirySearchParams searchParams)
        {
            var (items, totalCount) = await _unitOfWork.Inquiries.GetPagedAsync(
                searchParams.Page,
                searchParams.PageSize,
                (int?)searchParams.Status,
                (int?)searchParams.Priority,
                searchParams.AssignedToUserId,
                searchParams.PackageId,
                searchParams.SearchTerm,
                searchParams.FromDate,
                searchParams.ToDate);

            var dtos = _mapper.Map<List<InquiryListDto>>(items);

            return new PagedResult<InquiryListDto>
            {
                Items = dtos,
                Page = searchParams.Page,
                PageSize = searchParams.PageSize,
                TotalCount = totalCount
            };
        }

        public async Task<InquiryDto?> GetInquiryByIdAsync(int id)
        {
            var inquiry = await _unitOfWork.Inquiries.GetByIdAsync(id);
            return inquiry == null ? null : _mapper.Map<InquiryDto>(inquiry);
        }

        public async Task<InquiryDto?> UpdateInquiryStatusAsync(int id, UpdateInquiryStatusDto dto)
        {
            var inquiry = await _unitOfWork.Inquiries.GetByIdAsync(id);
            if (inquiry == null)
                return null;

            inquiry.Status = dto.Status;
            inquiry.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Inquiries.UpdateAsync(inquiry);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogInformation("Inquiry {InquiryId} status updated to {Status}", id, dto.Status);

            return _mapper.Map<InquiryDto>(inquiry);
        }

        public async Task<InquiryDto?> UpdateInquiryPriorityAsync(int id, UpdateInquiryPriorityDto dto)
        {
            var inquiry = await _unitOfWork.Inquiries.GetByIdAsync(id);
            if (inquiry == null)
                return null;

            inquiry.Priority = dto.Priority;
            inquiry.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Inquiries.UpdateAsync(inquiry);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogInformation("Inquiry {InquiryId} priority updated to {Priority}", id, dto.Priority);

            return _mapper.Map<InquiryDto>(inquiry);
        }

        public async Task<InquiryDto?> AssignInquiryAsync(int id, AssignInquiryDto dto)
        {
            var inquiry = await _unitOfWork.Inquiries.GetByIdAsync(id);
            if (inquiry == null)
                return null;

            if (dto.AssignedToUserId.HasValue)
            {
                var user = await _unitOfWork.Users.GetByIdAsync(dto.AssignedToUserId.Value);
                if (user == null)
                    return null;
            }

            inquiry.AssignedToUserId = dto.AssignedToUserId;
            inquiry.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Inquiries.UpdateAsync(inquiry);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogInformation("Inquiry {InquiryId} assigned to user {UserId}", id, dto.AssignedToUserId);

            return _mapper.Map<InquiryDto>(inquiry);
        }

        public async Task<InquiryDto?> AddInquiryNotesAsync(int id, AddInquiryNotesDto dto)
        {
            var inquiry = await _unitOfWork.Inquiries.GetByIdAsync(id);
            if (inquiry == null)
                return null;

            inquiry.AdminNotes = dto.AdminNotes;
            inquiry.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Inquiries.UpdateAsync(inquiry);
            await _unitOfWork.SaveChangesAsync();

            return _mapper.Map<InquiryDto>(inquiry);
        }

        public async Task<InquiryDto?> RespondToInquiryAsync(int id, RespondToInquiryDto dto)
        {
            var inquiry = await _unitOfWork.Inquiries.GetByIdAsync(id);
            if (inquiry == null)
                return null;

            inquiry.ResponseMessage = dto.ResponseMessage;
            inquiry.RespondedAt = DateTime.UtcNow;
            inquiry.Status = InquiryStatus.Responded;
            inquiry.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Inquiries.UpdateAsync(inquiry);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogInformation("Response added to inquiry {InquiryId}", id);

            return _mapper.Map<InquiryDto>(inquiry);
        }

        public async Task<bool> DeleteInquiryAsync(int id)
        {
            var inquiry = await _unitOfWork.Inquiries.GetByIdAsync(id);
            if (inquiry == null)
                return false;

            await _unitOfWork.Inquiries.DeleteAsync(inquiry);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogWarning("Inquiry {InquiryId} deleted", id);

            return true;
        }

        public async Task<InquiryStatisticsDto> GetInquiryStatisticsAsync()
        {
            var allInquiries = await _unitOfWork.Inquiries.GetAllAsync();
            var inquiries = allInquiries.ToList();

            return new InquiryStatisticsDto
            {
                TotalInquiries = inquiries.Count,
                NewInquiries = inquiries.Count(i => i.Status == InquiryStatus.New),
                InProgressInquiries = inquiries.Count(i => i.Status == InquiryStatus.InProgress),
                RespondedInquiries = inquiries.Count(i => i.Status == InquiryStatus.Responded),
                ClosedInquiries = inquiries.Count(i => i.Status == InquiryStatus.Closed),
                HighPriorityInquiries = inquiries.Count(i => i.Priority == InquiryPriority.High),
                UrgentInquiries = inquiries.Count(i => i.Priority == InquiryPriority.Urgent)
            };
        }
    }
}
