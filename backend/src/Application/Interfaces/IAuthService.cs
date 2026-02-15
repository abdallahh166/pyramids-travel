using System.Threading.Tasks;
using PyramidsTravel.Application.DTOs;

namespace PyramidsTravel.Application.Interfaces
{
    public interface IAuthService
    {
        Task<LoginResponseDto?> LoginAsync(LoginDto loginDto);
        Task<LoginResponseDto?> RefreshAsync(string refreshToken);
        Task<bool> LogoutAsync(string token);
        Task<bool> ValidateTokenAsync(string token);
    }
}
