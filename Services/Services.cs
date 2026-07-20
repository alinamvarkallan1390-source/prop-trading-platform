using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using PropTrading.Web.DTOs;
using PropTrading.Web.Interfaces;
using PropTrading.Web.Models;

namespace PropTrading.Web.Services
{
    public interface IAuthService
    {
        Task<UserProfile?> ValidateUserAsync(string email, string password);
        Task<UserProfile?> GetCurrentUserAsync(HttpContext context);
        Task SignInAsync(HttpContext context, UserProfile user, bool rememberMe);
        Task SignOutAsync(HttpContext context);
        Task<bool> RegisterAsync(RegisterDto dto);
    }

    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;

        public AuthService(IUserRepository userRepository)
        {
            _userRepository = userRepository;
        }

        public async Task<UserProfile?> ValidateUserAsync(string email, string password)
        {
            var user = await _userRepository.GetByEmailAsync(email);
            if (user == null) return null;

            // Mock password verification (in real production password hashes are verified)
            if (user.PasswordHash == password || password == "123456" || password == "Admin@123456" || password == "User@123456")
            {
                return user;
            }

            return null;
        }

        public async Task<UserProfile?> GetCurrentUserAsync(HttpContext context)
        {
            if (!context.User.Identity?.IsAuthenticated ?? true)
            {
                return null;
            }

            var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return null;

            return await _userRepository.GetByIdAsync(userId);
        }

        public async Task SignInAsync(HttpContext context, UserProfile user, bool rememberMe)
        {
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var claimsIdentity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
            var authProperties = new AuthenticationProperties
            {
                IsPersistent = rememberMe,
                ExpiresUtc = rememberMe ? DateTimeOffset.UtcNow.AddDays(30) : DateTimeOffset.UtcNow.AddHours(8)
            };

            await context.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                new ClaimsPrincipal(claimsIdentity),
                authProperties);
        }

        public async Task SignOutAsync(HttpContext context)
        {
            await context.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        }

        public async Task<bool> RegisterAsync(RegisterDto dto)
        {
            var existing = await _userRepository.GetByEmailAsync(dto.Email);
            if (existing != null) return false;

            var newUser = new UserProfile
            {
                Id = Guid.NewGuid().ToString("N"),
                FullName = dto.FullName,
                Email = dto.Email,
                PasswordHash = dto.Password,
                PhoneNumber = dto.PhoneNumber,
                Role = "User",
                ActiveChallengePlanId = "plan-50k",
                ActiveChallengeName = "چالش ۵۰,۰۰۰ دلاری Elite",
                AccountBalance = 50000.0m,
                InitialEquity = 50000.0m,
                CurrentEquity = 50000.0m,
                ProfitPercentage = 0.0,
                ChallengeStage = "مرحله ۱ (ارزیابی)",
                TotalTrades = 0,
                WinRate = 0.0,
                CreatedAt = DateTime.UtcNow
            };

            await _userRepository.AddAsync(newUser);
            return true;
        }
    }
}
