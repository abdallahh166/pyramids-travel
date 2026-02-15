using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;

namespace PyramidsTravel.API.Controllers
{
    [ApiController]
    [Route("api/v1/[controller]")]
    public class InquiriesController : ControllerBase
    {
        private readonly IInquiryService _inquiryService;
        private readonly ILogger<InquiriesController> _logger;

        public InquiriesController(
            IInquiryService inquiryService,
            ILogger<InquiriesController> logger)
        {
            _inquiryService = inquiryService;
            _logger = logger;
        }

        /// <summary>
        /// Submit a new inquiry (PUBLIC)
        /// </summary>
        [HttpPost]
        [AllowAnonymous]
        [ProducesResponseType(typeof(ApiResponse<InquiryDto>), 201)]
        public async Task<IActionResult> CreateInquiry([FromBody] CreateInquiryDto dto)
        {
            try
            {
                var inquiry = await _inquiryService.CreateInquiryAsync(dto);
                
                _logger.LogInformation("New inquiry submitted: {InquiryId} from {Email}", 
                    inquiry.Id, inquiry.Email);

                return CreatedAtAction(
                    nameof(GetInquiry),
                    new { id = inquiry.Id },
                    ApiResponse<InquiryDto>.SuccessResult(inquiry, "Inquiry submitted successfully")
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating inquiry");
                return StatusCode(500, ApiResponse<InquiryDto>
                    .ErrorResult("An error occurred while submitting the inquiry"));
            }
        }

        /// <summary>
        /// Get all inquiries with pagination and filters (ADMIN ONLY)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<PagedResult<InquiryListDto>>), 200)]
        public async Task<IActionResult> GetInquiries([FromQuery] InquirySearchParams searchParams)
        {
            try
            {
                var result = await _inquiryService.GetInquiriesAsync(searchParams);
                return Ok(ApiResponse<PagedResult<InquiryListDto>>.SuccessResult(result));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting inquiries");
                return StatusCode(500, ApiResponse<PagedResult<InquiryListDto>>
                    .ErrorResult("An error occurred while fetching inquiries"));
            }
        }

        /// <summary>
        /// Get inquiry by ID (ADMIN ONLY)
        /// </summary>
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<InquiryDto>), 200)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> GetInquiry(int id)
        {
            try
            {
                var inquiry = await _inquiryService.GetInquiryByIdAsync(id);
                
                if (inquiry == null)
                    return NotFound(ApiResponse<InquiryDto>.ErrorResult("Inquiry not found"));

                return Ok(ApiResponse<InquiryDto>.SuccessResult(inquiry));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting inquiry {InquiryId}", id);
                return StatusCode(500, ApiResponse<InquiryDto>
                    .ErrorResult("An error occurred while fetching the inquiry"));
            }
        }

        /// <summary>
        /// Update inquiry status (ADMIN ONLY)
        /// </summary>
        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<InquiryDto>), 200)]
        public async Task<IActionResult> UpdateInquiryStatus(int id, [FromBody] UpdateInquiryStatusDto dto)
        {
            try
            {
                var inquiry = await _inquiryService.UpdateInquiryStatusAsync(id, dto);
                
                if (inquiry == null)
                    return NotFound(ApiResponse<InquiryDto>.ErrorResult("Inquiry not found"));

                return Ok(ApiResponse<InquiryDto>
                    .SuccessResult(inquiry, "Inquiry status updated successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating inquiry status {InquiryId}", id);
                return StatusCode(500, ApiResponse<InquiryDto>
                    .ErrorResult("An error occurred while updating inquiry status"));
            }
        }

        /// <summary>
        /// Update inquiry priority (ADMIN ONLY)
        /// </summary>
        [HttpPatch("{id}/priority")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<InquiryDto>), 200)]
        public async Task<IActionResult> UpdateInquiryPriority(int id, [FromBody] UpdateInquiryPriorityDto dto)
        {
            try
            {
                var inquiry = await _inquiryService.UpdateInquiryPriorityAsync(id, dto);
                
                if (inquiry == null)
                    return NotFound(ApiResponse<InquiryDto>.ErrorResult("Inquiry not found"));

                return Ok(ApiResponse<InquiryDto>
                    .SuccessResult(inquiry, "Inquiry priority updated successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating inquiry priority {InquiryId}", id);
                return StatusCode(500, ApiResponse<InquiryDto>
                    .ErrorResult("An error occurred while updating inquiry priority"));
            }
        }

        /// <summary>
        /// Assign inquiry to a user (ADMIN ONLY)
        /// </summary>
        [HttpPatch("{id}/assign")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<InquiryDto>), 200)]
        public async Task<IActionResult> AssignInquiry(int id, [FromBody] AssignInquiryDto dto)
        {
            try
            {
                var inquiry = await _inquiryService.AssignInquiryAsync(id, dto);
                
                if (inquiry == null)
                    return NotFound(ApiResponse<InquiryDto>.ErrorResult("Inquiry not found"));

                return Ok(ApiResponse<InquiryDto>
                    .SuccessResult(inquiry, "Inquiry assigned successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error assigning inquiry {InquiryId}", id);
                return StatusCode(500, ApiResponse<InquiryDto>
                    .ErrorResult("An error occurred while assigning inquiry"));
            }
        }

        /// <summary>
        /// Add admin notes to inquiry (ADMIN ONLY)
        /// </summary>
        [HttpPatch("{id}/notes")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<InquiryDto>), 200)]
        public async Task<IActionResult> AddInquiryNotes(int id, [FromBody] AddInquiryNotesDto dto)
        {
            try
            {
                var inquiry = await _inquiryService.AddInquiryNotesAsync(id, dto);
                
                if (inquiry == null)
                    return NotFound(ApiResponse<InquiryDto>.ErrorResult("Inquiry not found"));

                return Ok(ApiResponse<InquiryDto>
                    .SuccessResult(inquiry, "Notes added successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error adding notes to inquiry {InquiryId}", id);
                return StatusCode(500, ApiResponse<InquiryDto>
                    .ErrorResult("An error occurred while adding notes"));
            }
        }

        /// <summary>
        /// Respond to inquiry (ADMIN ONLY)
        /// </summary>
        [HttpPost("{id}/respond")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<InquiryDto>), 200)]
        public async Task<IActionResult> RespondToInquiry(int id, [FromBody] RespondToInquiryDto dto)
        {
            try
            {
                var inquiry = await _inquiryService.RespondToInquiryAsync(id, dto);
                
                if (inquiry == null)
                    return NotFound(ApiResponse<InquiryDto>.ErrorResult("Inquiry not found"));

                return Ok(ApiResponse<InquiryDto>
                    .SuccessResult(inquiry, "Response sent successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error responding to inquiry {InquiryId}", id);
                return StatusCode(500, ApiResponse<InquiryDto>
                    .ErrorResult("An error occurred while responding to inquiry"));
            }
        }

        /// <summary>
        /// Delete inquiry (SUPER ADMIN ONLY)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
        public async Task<IActionResult> DeleteInquiry(int id)
        {
            try
            {
                var result = await _inquiryService.DeleteInquiryAsync(id);
                
                if (!result)
                    return NotFound(ApiResponse<bool>.ErrorResult("Inquiry not found"));

                _logger.LogWarning("Inquiry deleted: {InquiryId} by user {UserId}", 
                    id, User.Identity?.Name);

                return Ok(ApiResponse<bool>.SuccessResult(true, "Inquiry deleted successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting inquiry {InquiryId}", id);
                return StatusCode(500, ApiResponse<bool>
                    .ErrorResult("An error occurred while deleting inquiry"));
            }
        }

        /// <summary>
        /// Get inquiry statistics (ADMIN ONLY)
        /// </summary>
        [HttpGet("statistics")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<InquiryStatisticsDto>), 200)]
        public async Task<IActionResult> GetInquiryStatistics()
        {
            try
            {
                var statistics = await _inquiryService.GetInquiryStatisticsAsync();
                return Ok(ApiResponse<InquiryStatisticsDto>.SuccessResult(statistics));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting inquiry statistics");
                return StatusCode(500, ApiResponse<InquiryStatisticsDto>
                    .ErrorResult("An error occurred while fetching statistics"));
            }
        }
    }
}
