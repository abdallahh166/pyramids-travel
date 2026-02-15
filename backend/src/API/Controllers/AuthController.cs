using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;

namespace PyramidsTravel.API.Controllers
{
    [ApiController]
    [Route("api/v1/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(
            IAuthService authService,
            ILogger<AuthController> logger)
        {
            _authService = authService;
            _logger = logger;
        }

        /// <summary>
        /// Login with username and password
        /// </summary>
        [HttpPost("login")]
        [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), 200)]
        [ProducesResponseType(401)]
        [AllowAnonymous]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            try
            {
                if (string.IsNullOrEmpty(loginDto.Username) || string.IsNullOrEmpty(loginDto.Password))
                {
                    return BadRequest(ApiResponse<LoginResponseDto>
                        .ErrorResult("Username and password are required"));
                }

                var result = await _authService.LoginAsync(loginDto);

                if (result == null)
                {
                    _logger.LogWarning("Failed login attempt for username: {Username}", loginDto.Username);
                    return Unauthorized(ApiResponse<LoginResponseDto>
                        .ErrorResult("Invalid username or password"));
                }

                _logger.LogInformation("User logged in: {Username}", loginDto.Username);

                return Ok(ApiResponse<LoginResponseDto>
                    .SuccessResult(result, "Login successful"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during login");
                return StatusCode(500, ApiResponse<LoginResponseDto>
                    .ErrorResult("An error occurred during login"));
            }
        }

        /// <summary>
        /// Exchange refresh token for new access token and refresh token
        /// </summary>
        [HttpPost("refresh")]
        [ProducesResponseType(typeof(ApiResponse<LoginResponseDto>), 200)]
        [ProducesResponseType(401)]
        [AllowAnonymous]
        public async Task<IActionResult> Refresh([FromBody] RefreshTokenDto dto)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(dto.RefreshToken))
                {
                    return BadRequest(ApiResponse<LoginResponseDto>
                        .ErrorResult("Refresh token is required"));
                }

                var result = await _authService.RefreshAsync(dto.RefreshToken);

                if (result == null)
                {
                    return Unauthorized(ApiResponse<LoginResponseDto>
                        .ErrorResult("Invalid or expired refresh token"));
                }

                return Ok(ApiResponse<LoginResponseDto>
                    .SuccessResult(result, "Token refreshed"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during token refresh");
                return StatusCode(500, ApiResponse<LoginResponseDto>
                    .ErrorResult("An error occurred during token refresh"));
            }
        }

        /// <summary>
        /// Logout (invalidate current token via blocklist)
        /// </summary>
        [HttpPost("logout")]
        [Authorize]
        [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
        public async Task<IActionResult> Logout()
        {
            try
            {
                var token = Request.Headers["Authorization"].ToString().Replace("Bearer ", "");
                await _authService.LogoutAsync(token);

                _logger.LogInformation("User logged out: {Username}", User.Identity?.Name);

                return Ok(ApiResponse<bool>
                    .SuccessResult(true, "Logout successful"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during logout");
                return StatusCode(500, ApiResponse<bool>
                    .ErrorResult("An error occurred during logout"));
            }
        }

        /// <summary>
        /// Validate token and return current user (synchronous; no I/O).
        /// </summary>
        [HttpGet("validate")]
        [Authorize]
        [ProducesResponseType(typeof(ApiResponse<UserDto>), 200)]
        public Task<IActionResult> ValidateToken()
        {
            try
            {
                var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
                var usernameClaim = User.FindFirst(System.Security.Claims.ClaimTypes.Name);
                var emailClaim = User.FindFirst(System.Security.Claims.ClaimTypes.Email);
                var roleClaim = User.FindFirst(System.Security.Claims.ClaimTypes.Role);
                var fullNameClaim = User.FindFirst("FullName");

                if (userIdClaim == null || usernameClaim == null)
                {
                    return Task.FromResult<IActionResult>(Unauthorized(ApiResponse<UserDto>
                        .ErrorResult("Invalid token")));
                }

                var userDto = new UserDto
                {
                    Id = int.Parse(userIdClaim.Value),
                    Username = usernameClaim.Value,
                    Email = emailClaim?.Value ?? "",
                    FullName = fullNameClaim?.Value ?? "",
                    Role = roleClaim?.Value ?? ""
                };

                return Task.FromResult<IActionResult>(Ok(ApiResponse<UserDto>
                    .SuccessResult(userDto, "Token is valid")));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error validating token");
                return Task.FromResult<IActionResult>(StatusCode(500, ApiResponse<UserDto>
                    .ErrorResult("An error occurred while validating token")));
            }
        }
    }
}
