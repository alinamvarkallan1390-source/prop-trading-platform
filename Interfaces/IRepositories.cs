using PropTrading.Web.Models;

namespace PropTrading.Web.Interfaces
{
    public interface IChallengeRepository
    {
        Task<List<ChallengePlan>> GetAllAsync();
        Task<ChallengePlan?> GetByIdAsync(string id);
        Task AddAsync(ChallengePlan plan);
        Task UpdateAsync(ChallengePlan plan);
        Task DeleteAsync(string id);
    }

    public interface IUserRepository
    {
        Task<List<UserProfile>> GetAllAsync();
        Task<UserProfile?> GetByIdAsync(string id);
        Task<UserProfile?> GetByEmailAsync(string email);
        Task AddAsync(UserProfile user);
        Task UpdateAsync(UserProfile user);
        Task DeleteAsync(string id);
    }

    public interface ITradeRepository
    {
        Task<List<TradeItem>> GetByUserIdAsync(string userId);
        Task AddAsync(TradeItem trade);
    }

    public interface IContactRepository
    {
        Task<List<ContactMessage>> GetAllAsync();
        Task<ContactMessage?> GetByIdAsync(string id);
        Task AddAsync(ContactMessage message);
        Task MarkAsReadAsync(string id);
        Task DeleteAsync(string id);
    }

    public interface IFaqRepository
    {
        Task<List<FaqItem>> GetAllAsync();
        Task<FaqItem?> GetByIdAsync(string id);
        Task AddAsync(FaqItem item);
        Task UpdateAsync(FaqItem item);
        Task DeleteAsync(string id);
    }

    public interface INewsRepository
    {
        Task<List<NewsItem>> GetAllAsync();
        Task<NewsItem?> GetByIdAsync(string id);
        Task AddAsync(NewsItem news);
        Task UpdateAsync(NewsItem news);
        Task DeleteAsync(string id);
    }

    public interface ILeaderboardRepository
    {
        Task<List<LeaderboardUser>> GetAllAsync();
    }

    public interface ISiteSettingsRepository
    {
        Task<SiteSettings> GetAsync();
        Task UpdateAsync(SiteSettings settings);
    }

    public interface INotificationRepository
    {
        Task<List<UserNotification>> GetByUserIdAsync(string userId);
        Task AddAsync(UserNotification notification);
        Task MarkAllAsReadAsync(string userId);
    }
}
