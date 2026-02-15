using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;

namespace PyramidsTravel.API.Controllers
{
    [ApiController]
    [Route("api/v1/[controller]")]
    public class DestinationsController : ControllerBase
    {
        private readonly IDestinationService _destinationService;
        private readonly ILogger<DestinationsController> _logger;

        public DestinationsController(
            IDestinationService destinationService,
            ILogger<DestinationsController> logger)
        {
            _destinationService = destinationService;
            _logger = logger;
        }

        /// <summary>
        /// Get all active destinations (PUBLIC)
        /// </summary>
        [HttpGet("active")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<DestinationDto>>), 200)]
        [AllowAnonymous]
        public async Task<IActionResult> GetActiveDestinations()
        {
            try
            {
                var destinations = await _destinationService.GetActiveDestinationsAsync();
                return Ok(ApiResponse<IEnumerable<DestinationDto>>.SuccessResult(destinations));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting active destinations");
                return StatusCode(500, ApiResponse<IEnumerable<DestinationDto>>
                    .ErrorResult("An error occurred while fetching destinations"));
            }
        }

        /// <summary>
        /// Get destination by ID (PUBLIC)
        /// </summary>
        [HttpGet("{id}")]
        [ProducesResponseType(typeof(ApiResponse<DestinationDto>), 200)]
        [ProducesResponseType(404)]
        [AllowAnonymous]
        public async Task<IActionResult> GetDestination(int id)
        {
            try
            {
                var destination = await _destinationService.GetDestinationByIdAsync(id);
                
                if (destination == null)
                    return NotFound(ApiResponse<DestinationDto>.ErrorResult("Destination not found"));

                return Ok(ApiResponse<DestinationDto>.SuccessResult(destination));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting destination {DestinationId}", id);
                return StatusCode(500, ApiResponse<DestinationDto>
                    .ErrorResult("An error occurred while fetching the destination"));
            }
        }

        // ========== ADMIN ENDPOINTS (Require Authentication) ==========

        /// <summary>
        /// Get all destinations including inactive (ADMIN ONLY)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<DestinationDto>>), 200)]
        public async Task<IActionResult> GetAllDestinations()
        {
            try
            {
                var destinations = await _destinationService.GetAllDestinationsAsync();
                return Ok(ApiResponse<IEnumerable<DestinationDto>>.SuccessResult(destinations));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting all destinations");
                return StatusCode(500, ApiResponse<IEnumerable<DestinationDto>>
                    .ErrorResult("An error occurred while fetching destinations"));
            }
        }

        /// <summary>
        /// Create a new destination (ADMIN ONLY)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<DestinationDto>), 201)]
        public async Task<IActionResult> CreateDestination([FromBody] CreateUpdateDestinationDto dto)
        {
            try
            {
                var destination = await _destinationService.CreateDestinationAsync(dto);
                
                _logger.LogInformation("Destination created: {DestinationId} by user {UserId}", 
                    destination.Id, User.Identity?.Name);

                return CreatedAtAction(
                    nameof(GetDestination),
                    new { id = destination.Id },
                    ApiResponse<DestinationDto>.SuccessResult(destination, "Destination created successfully")
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating destination");
                return StatusCode(500, ApiResponse<DestinationDto>
                    .ErrorResult("An error occurred while creating the destination"));
            }
        }

        /// <summary>
        /// Update an existing destination (ADMIN ONLY)
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<DestinationDto>), 200)]
        public async Task<IActionResult> UpdateDestination(int id, [FromBody] CreateUpdateDestinationDto dto)
        {
            try
            {
                var destination = await _destinationService.UpdateDestinationAsync(id, dto);
                
                if (destination == null)
                    return NotFound(ApiResponse<DestinationDto>.ErrorResult("Destination not found"));

                _logger.LogInformation("Destination updated: {DestinationId} by user {UserId}", 
                    id, User.Identity?.Name);

                return Ok(ApiResponse<DestinationDto>
                    .SuccessResult(destination, "Destination updated successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating destination {DestinationId}", id);
                return StatusCode(500, ApiResponse<DestinationDto>
                    .ErrorResult("An error occurred while updating the destination"));
            }
        }

        /// <summary>
        /// Delete a destination (SUPER ADMIN ONLY)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
        public async Task<IActionResult> DeleteDestination(int id)
        {
            try
            {
                var result = await _destinationService.DeleteDestinationAsync(id);
                
                if (!result)
                    return BadRequest(ApiResponse<bool>
                        .ErrorResult("Destination not found or is being used in packages"));

                _logger.LogWarning("Destination deleted: {DestinationId} by user {UserId}", 
                    id, User.Identity?.Name);

                return Ok(ApiResponse<bool>.SuccessResult(true, "Destination deleted successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting destination {DestinationId}", id);
                return StatusCode(500, ApiResponse<bool>
                    .ErrorResult("An error occurred while deleting the destination"));
            }
        }

        /// <summary>
        /// Toggle destination active status (ADMIN ONLY)
        /// </summary>
        [HttpPatch("{id}/toggle-active")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
        public async Task<IActionResult> ToggleDestinationActive(int id)
        {
            try
            {
                var result = await _destinationService.ToggleDestinationActiveAsync(id);
                
                if (!result)
                    return NotFound(ApiResponse<bool>.ErrorResult("Destination not found"));

                return Ok(ApiResponse<bool>.SuccessResult(true, "Destination status updated"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error toggling destination status {DestinationId}", id);
                return StatusCode(500, ApiResponse<bool>
                    .ErrorResult("An error occurred while updating destination status"));
            }
        }
    }
}
