using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;
using PyramidsTravel.Domain.Entities;
using PyramidsTravel.Domain.Interfaces;

namespace PyramidsTravel.Application.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IConfiguration _configuration;
        private readonly ITokenBlocklist _tokenBlocklist;
        private readonly IRefreshTokenStore _refreshTokenStore;

        public AuthService(
            IUnitOfWork unitOfWork,
            IConfiguration configuration,
            ITokenBlocklist tokenBlocklist,
            IRefreshTokenStore refreshTokenStore)
        {
            _unitOfWork = unitOfWork;
            _configuration = configuration;
            _tokenBlocklist = tokenBlocklist;
            _refreshTokenStore = refreshTokenStore;
        }

        public async Task<LoginResponseDto?> LoginAsync(LoginDto loginDto)
        {
            // Find user by username
            var user = await _unitOfWork.Users.GetFirstOrDefaultAsync(u => 
                u.Username == loginDto.Username && u.IsActive);

            if (user == null)
                return null;

            // Verify password
            if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
                return null;

            // Update last login
            user.LastLoginAt = DateTime.UtcNow;
            await _unitOfWork.Users.UpdateAsync(user);
            await _unitOfWork.SaveChangesAsync();

            // Generate JWT token and refresh token
            var token = GenerateJwtToken(user);
            var refreshToken = GenerateRefreshToken();
            var expiresAt = DateTime.UtcNow.AddMinutes(int.Parse(_configuration["JWT:ExpiryMinutes"] ?? "1440"));
            _refreshTokenStore.Store(user.Id, refreshToken, expiresAt.AddMinutes(60)); // refresh valid 1h longer

            return new LoginResponseDto
            {
                Token = token,
                RefreshToken = refreshToken,
                ExpiresAt = expiresAt,
                User = new UserDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Email = user.Email,
                    FullName = user.FullName,
                    Role = user.Role.ToString()
                }
            };
        }

        public async Task<LoginResponseDto?> RefreshAsync(string refreshToken)
        {
            var userId = _refreshTokenStore.TryGetUserId(refreshToken);
            if (!userId.HasValue)
                return null;

            var user = await _unitOfWork.Users.GetByIdAsync(userId.Value);
            if (user == null || !user.IsActive)
                return null;

            var token = GenerateJwtToken(user);
            var newRefreshToken = GenerateRefreshToken();
            var expiresAt = DateTime.UtcNow.AddMinutes(int.Parse(_configuration["JWT:ExpiryMinutes"] ?? "1440"));
            _refreshTokenStore.Store(user.Id, newRefreshToken, expiresAt.AddMinutes(60));

            return new LoginResponseDto
            {
                Token = token,
                RefreshToken = newRefreshToken,
                ExpiresAt = expiresAt,
                User = new UserDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Email = user.Email,
                    FullName = user.FullName,
                    Role = user.Role.ToString()
                }
            };
        }

        public async Task<bool> LogoutAsync(string token)
        {
            try
            {
                var handler = new JwtSecurityTokenHandler();
                if (handler.CanReadToken(token))
                {
                    var jwt = handler.ReadJwtToken(token.Replace("Bearer ", "").Trim());
                    var jti = jwt.Claims?.FirstOrDefault(c => c.Type == JwtRegisteredClaimNames.Jti)?.Value;
                    if (!string.IsNullOrEmpty(jti))
                        _tokenBlocklist.Add(jti);
                }
            }
            catch
            {
                // Token invalid or expired; nothing to blocklist
            }

            return await Task.FromResult(true);
        }

        public async Task<bool> ValidateTokenAsync(string token)
        {
            try
            {
                var tokenHandler = new JwtSecurityTokenHandler();
                var key = Encoding.UTF8.GetBytes(_configuration["JWT:SecretKey"] ?? "");

                tokenHandler.ValidateToken(token, new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(key),
                    ValidateIssuer = true,
                    ValidIssuer = _configuration["JWT:Issuer"],
                    ValidateAudience = true,
                    ValidAudience = _configuration["JWT:Audience"],
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero
                }, out SecurityToken validatedToken);

                return await Task.FromResult(true);
            }
            catch
            {
                return await Task.FromResult(false);
            }
        }

        private string GenerateJwtToken(User user)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(_configuration["JWT:SecretKey"] ?? "");
            var expiryMinutes = int.Parse(_configuration["JWT:ExpiryMinutes"] ?? "1440");

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role.ToString()),
                new Claim("FullName", user.FullName),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(expiryMinutes),
                Issuer = _configuration["JWT:Issuer"],
                Audience = _configuration["JWT:Audience"],
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        private string GenerateRefreshToken()
        {
            // Simple refresh token generation
            // In production, store this in database with expiry
            return Guid.NewGuid().ToString();
        }
    }
}
