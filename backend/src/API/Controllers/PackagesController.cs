using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;

namespace PyramidsTravel.API.Controllers
{
    [ApiController]
    [Route("api/v1/[controller]")]
    public class PackagesController : ControllerBase
    {
        private readonly IPackageService _packageService;
        private readonly ILogger<PackagesController> _logger;

        public PackagesController(
            IPackageService packageService,
            ILogger<PackagesController> logger)
        {
            _packageService = packageService;
            _logger = logger;
        }

        /// <summary>
        /// Get all packages with pagination and filters. Public: active only. Admin: use includeInactive=true to see inactive.
        /// </summary>
        [HttpGet]
        [ProducesResponseType(typeof(ApiResponse<PagedResult<PackageListDto>>), 200)]
        public async Task<IActionResult> GetPackages([FromQuery] PackageSearchParams searchParams)
        {
            try
            {
                var isAdmin = User.Identity?.IsAuthenticated == true && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));
                if (!isAdmin)
                    searchParams.IncludeInactive = false;
                var result = await _packageService.GetPackagesAsync(searchParams);
                return Ok(ApiResponse<PagedResult<PackageListDto>>.SuccessResult(result));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting packages");
                return StatusCode(500, ApiResponse<PagedResult<PackageListDto>>
                    .ErrorResult("An error occurred while fetching packages"));
            }
        }

        /// <summary>
        /// Get package by ID (PUBLIC)
        /// </summary>
        [HttpGet("{id}")]
        [ProducesResponseType(typeof(ApiResponse<PackageDetailDto>), 200)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> GetPackage(int id)
        {
            try
            {
                var package = await _packageService.GetPackageByIdAsync(id);
                
                if (package == null)
                    return NotFound(ApiResponse<PackageDetailDto>.ErrorResult("Package not found"));

                // Increment view count (fire and forget)
                _ = Task.Run(async () => await _packageService.IncrementViewCountAsync(id));

                return Ok(ApiResponse<PackageDetailDto>.SuccessResult(package));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting package {PackageId}", id);
                return StatusCode(500, ApiResponse<PackageDetailDto>
                    .ErrorResult("An error occurred while fetching the package"));
            }
        }

        /// <summary>
        /// Get package by slug (PUBLIC)
        /// </summary>
        [HttpGet("slug/{slug}")]
        [ProducesResponseType(typeof(ApiResponse<PackageDetailDto>), 200)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> GetPackageBySlug(string slug, [FromQuery] string lang = "en")
        {
            try
            {
                var package = await _packageService.GetPackageBySlugAsync(slug, lang);
                
                if (package == null)
                    return NotFound(ApiResponse<PackageDetailDto>.ErrorResult("Package not found"));

                // Increment view count
                _ = Task.Run(async () => await _packageService.IncrementViewCountAsync(package.Id));

                return Ok(ApiResponse<PackageDetailDto>.SuccessResult(package));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting package by slug {Slug}", slug);
                return StatusCode(500, ApiResponse<PackageDetailDto>
                    .ErrorResult("An error occurred while fetching the package"));
            }
        }

        /// <summary>
        /// Get featured packages (PUBLIC)
        /// </summary>
        [HttpGet("featured")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<PackageListDto>>), 200)]
        public async Task<IActionResult> GetFeaturedPackages([FromQuery] int count = 6)
        {
            try
            {
                var packages = await _packageService.GetFeaturedPackagesAsync(count);
                return Ok(ApiResponse<IEnumerable<PackageListDto>>.SuccessResult(packages));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting featured packages");
                return StatusCode(500, ApiResponse<IEnumerable<PackageListDto>>
                    .ErrorResult("An error occurred while fetching featured packages"));
            }
        }

        // ========== ADMIN ENDPOINTS (Require Authentication) ==========

        /// <summary>
        /// Create a new package (ADMIN ONLY)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<PackageDetailDto>), 201)]
        public async Task<IActionResult> CreatePackage([FromBody] CreateUpdatePackageDto dto)
        {
            try
            {
                var package = await _packageService.CreatePackageAsync(dto);
                
                _logger.LogInformation("Package created: {PackageId} by user {UserId}", 
                    package.Id, User.Identity?.Name);

                return CreatedAtAction(
                    nameof(GetPackage),
                    new { id = package.Id },
                    ApiResponse<PackageDetailDto>.SuccessResult(package, "Package created successfully")
                );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating package");
                return StatusCode(500, ApiResponse<PackageDetailDto>
                    .ErrorResult("An error occurred while creating the package"));
            }
        }

        /// <summary>
        /// Update an existing package (ADMIN ONLY)
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<PackageDetailDto>), 200)]
        public async Task<IActionResult> UpdatePackage(int id, [FromBody] CreateUpdatePackageDto dto)
        {
            try
            {
                var package = await _packageService.UpdatePackageAsync(id, dto);
                
                if (package == null)
                    return NotFound(ApiResponse<PackageDetailDto>.ErrorResult("Package not found"));

                _logger.LogInformation("Package updated: {PackageId} by user {UserId}", 
                    id, User.Identity?.Name);

                return Ok(ApiResponse<PackageDetailDto>
                    .SuccessResult(package, "Package updated successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating package {PackageId}", id);
                return StatusCode(500, ApiResponse<PackageDetailDto>
                    .ErrorResult("An error occurred while updating the package"));
            }
        }

        /// <summary>
        /// Delete a package (SUPER ADMIN ONLY)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
        public async Task<IActionResult> DeletePackage(int id)
        {
            try
            {
                var result = await _packageService.DeletePackageAsync(id);
                
                if (!result)
                    return NotFound(ApiResponse<bool>.ErrorResult("Package not found"));

                _logger.LogWarning("Package deleted: {PackageId} by user {UserId}", 
                    id, User.Identity?.Name);

                return Ok(ApiResponse<bool>.SuccessResult(true, "Package deleted successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting package {PackageId}", id);
                return StatusCode(500, ApiResponse<bool>
                    .ErrorResult("An error occurred while deleting the package"));
            }
        }

        /// <summary>
        /// Toggle package active status (ADMIN ONLY)
        /// </summary>
        [HttpPatch("{id}/toggle-active")]
        [Authorize(Roles = "Admin,SuperAdmin")]
        [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
        public async Task<IActionResult> TogglePackageActive(int id)
        {
            try
            {
                var result = await _packageService.TogglePackageActiveAsync(id);
                
                if (!result)
                    return NotFound(ApiResponse<bool>.ErrorResult("Package not found"));

                return Ok(ApiResponse<bool>.SuccessResult(true, "Package status updated"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error toggling package status {PackageId}", id);
                return StatusCode(500, ApiResponse<bool>
                    .ErrorResult("An error occurred while updating package status"));
            }
        }
    }
}
