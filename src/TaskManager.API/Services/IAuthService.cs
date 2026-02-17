using TaskManager.API.Models;
using TaskManager.API.Models.DTOs;

namespace TaskManager.API.Services
{
    public interface IAuthService
    {
        Task<AuthResponse?> LoginAsync(LoginRequest request);
        Task<AuthResponse?> RegisterAsync(RegisterRequest request);
        Task<AuthResponse?> RefreshTokenAsync(string refreshToken);
        Task<bool> RevokeTokenAsync(string refreshToken);
        string GenerateJwtToken(User user);
        string GenerateRefreshToken();
        Task<User?> GetCurrentUserAsync(string token);
    }
}
