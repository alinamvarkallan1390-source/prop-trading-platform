using PropTrading.Web.Helpers;
using PropTrading.Web.Interfaces;
using PropTrading.Web.Models;

namespace PropTrading.Web.Repositories
{
    public class JsonChallengeRepository : IChallengeRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "challenges.json";

        public JsonChallengeRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<List<ChallengePlan>> GetAllAsync()
        {
            return await _storage.LoadAsync<ChallengePlan>(FileName);
        }

        public async Task<ChallengePlan?> GetByIdAsync(string id)
        {
            var items = await GetAllAsync();
            return items.FirstOrDefault(x => x.Id == id);
        }

        public async Task AddAsync(ChallengePlan plan)
        {
            var items = await GetAllAsync();
            if (string.IsNullOrEmpty(plan.Id)) plan.Id = Guid.NewGuid().ToString("N");
            items.Add(plan);
            await _storage.SaveAsync(FileName, items);
        }

        public async Task UpdateAsync(ChallengePlan plan)
        {
            var items = await GetAllAsync();
            var index = items.FindIndex(x => x.Id == plan.Id);
            if (index >= 0)
            {
                items[index] = plan;
                await _storage.SaveAsync(FileName, items);
            }
        }

        public async Task DeleteAsync(string id)
        {
            var items = await GetAllAsync();
            items.RemoveAll(x => x.Id == id);
            await _storage.SaveAsync(FileName, items);
        }
    }

    public class JsonUserRepository : IUserRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "users.json";

        public JsonUserRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<List<UserProfile>> GetAllAsync()
        {
            return await _storage.LoadAsync<UserProfile>(FileName);
        }

        public async Task<UserProfile?> GetByIdAsync(string id)
        {
            var items = await GetAllAsync();
            return items.FirstOrDefault(x => x.Id == id);
        }

        public async Task<UserProfile?> GetByEmailAsync(string email)
        {
            var items = await GetAllAsync();
            return items.FirstOrDefault(x => x.Email.Equals(email, StringComparison.OrdinalIgnoreCase));
        }

        public async Task AddAsync(UserProfile user)
        {
            var items = await GetAllAsync();
            if (string.IsNullOrEmpty(user.Id)) user.Id = Guid.NewGuid().ToString("N");
            items.Add(user);
            await _storage.SaveAsync(FileName, items);
        }

        public async Task UpdateAsync(UserProfile user)
        {
            var items = await GetAllAsync();
            var index = items.FindIndex(x => x.Id == user.Id);
            if (index >= 0)
            {
                items[index] = user;
                await _storage.SaveAsync(FileName, items);
            }
        }

        public async Task DeleteAsync(string id)
        {
            var items = await GetAllAsync();
            items.RemoveAll(x => x.Id == id);
            await _storage.SaveAsync(FileName, items);
        }
    }

    public class JsonTradeRepository : ITradeRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "trades.json";

        public JsonTradeRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<List<TradeItem>> GetByUserIdAsync(string userId)
        {
            var items = await _storage.LoadAsync<TradeItem>(FileName);
            return items.Where(x => x.UserId == userId).OrderByDescending(x => x.OpenTime).ToList();
        }

        public async Task AddAsync(TradeItem trade)
        {
            var items = await _storage.LoadAsync<TradeItem>(FileName);
            if (string.IsNullOrEmpty(trade.Id)) trade.Id = Guid.NewGuid().ToString("N");
            items.Add(trade);
            await _storage.SaveAsync(FileName, items);
        }
    }

    public class JsonContactRepository : IContactRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "contacts.json";

        public JsonContactRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<List<ContactMessage>> GetAllAsync()
        {
            var items = await _storage.LoadAsync<ContactMessage>(FileName);
            return items.OrderByDescending(x => x.CreatedAt).ToList();
        }

        public async Task<ContactMessage?> GetByIdAsync(string id)
        {
            var items = await GetAllAsync();
            return items.FirstOrDefault(x => x.Id == id);
        }

        public async Task AddAsync(ContactMessage message)
        {
            var items = await _storage.LoadAsync<ContactMessage>(FileName);
            if (string.IsNullOrEmpty(message.Id)) message.Id = Guid.NewGuid().ToString("N");
            items.Add(message);
            await _storage.SaveAsync(FileName, items);
        }

        public async Task MarkAsReadAsync(string id)
        {
            var items = await _storage.LoadAsync<ContactMessage>(FileName);
            var item = items.FirstOrDefault(x => x.Id == id);
            if (item != null)
            {
                item.IsRead = true;
                item.ReplyStatus = "بررسی شده";
                await _storage.SaveAsync(FileName, items);
            }
        }

        public async Task DeleteAsync(string id)
        {
            var items = await _storage.LoadAsync<ContactMessage>(FileName);
            items.RemoveAll(x => x.Id == id);
            await _storage.SaveAsync(FileName, items);
        }
    }

    public class JsonFaqRepository : IFaqRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "faqs.json";

        public JsonFaqRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<List<FaqItem>> GetAllAsync()
        {
            var items = await _storage.LoadAsync<FaqItem>(FileName);
            return items.OrderBy(x => x.Order).ToList();
        }

        public async Task<FaqItem?> GetByIdAsync(string id)
        {
            var items = await GetAllAsync();
            return items.FirstOrDefault(x => x.Id == id);
        }

        public async Task AddAsync(FaqItem item)
        {
            var items = await _storage.LoadAsync<FaqItem>(FileName);
            if (string.IsNullOrEmpty(item.Id)) item.Id = Guid.NewGuid().ToString("N");
            items.Add(item);
            await _storage.SaveAsync(FileName, items);
        }

        public async Task UpdateAsync(FaqItem item)
        {
            var items = await _storage.LoadAsync<FaqItem>(FileName);
            var idx = items.FindIndex(x => x.Id == item.Id);
            if (idx >= 0)
            {
                items[idx] = item;
                await _storage.SaveAsync(FileName, items);
            }
        }

        public async Task DeleteAsync(string id)
        {
            var items = await _storage.LoadAsync<FaqItem>(FileName);
            items.RemoveAll(x => x.Id == id);
            await _storage.SaveAsync(FileName, items);
        }
    }

    public class JsonNewsRepository : INewsRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "news.json";

        public JsonNewsRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<List<NewsItem>> GetAllAsync()
        {
            var items = await _storage.LoadAsync<NewsItem>(FileName);
            return items.OrderByDescending(x => x.PublishedAt).ToList();
        }

        public async Task<NewsItem?> GetByIdAsync(string id)
        {
            var items = await GetAllAsync();
            return items.FirstOrDefault(x => x.Id == id);
        }

        public async Task AddAsync(NewsItem news)
        {
            var items = await _storage.LoadAsync<NewsItem>(FileName);
            if (string.IsNullOrEmpty(news.Id)) news.Id = Guid.NewGuid().ToString("N");
            items.Add(news);
            await _storage.SaveAsync(FileName, items);
        }

        public async Task UpdateAsync(NewsItem news)
        {
            var items = await _storage.LoadAsync<NewsItem>(FileName);
            var idx = items.FindIndex(x => x.Id == news.Id);
            if (idx >= 0)
            {
                items[idx] = news;
                await _storage.SaveAsync(FileName, items);
            }
        }

        public async Task DeleteAsync(string id)
        {
            var items = await _storage.LoadAsync<NewsItem>(FileName);
            items.RemoveAll(x => x.Id == id);
            await _storage.SaveAsync(FileName, items);
        }
    }

    public class JsonLeaderboardRepository : ILeaderboardRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "leaderboard.json";

        public JsonLeaderboardRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<List<LeaderboardUser>> GetAllAsync()
        {
            var items = await _storage.LoadAsync<LeaderboardUser>(FileName);
            return items.OrderBy(x => x.Rank).ToList();
        }
    }

    public class JsonSiteSettingsRepository : ISiteSettingsRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "settings.json";

        public JsonSiteSettingsRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<SiteSettings> GetAsync()
        {
            var settings = await _storage.LoadSingleAsync<SiteSettings>(FileName);
            return settings ?? new SiteSettings();
        }

        public async Task UpdateAsync(SiteSettings settings)
        {
            await _storage.SaveAsync(FileName, settings);
        }
    }

    public class JsonNotificationRepository : INotificationRepository
    {
        private readonly JsonFileStorage _storage;
        private const string FileName = "notifications.json";

        public JsonNotificationRepository(JsonFileStorage storage)
        {
            _storage = storage;
        }

        public async Task<List<UserNotification>> GetByUserIdAsync(string userId)
        {
            var items = await _storage.LoadAsync<UserNotification>(FileName);
            return items.Where(x => x.UserId == userId).OrderByDescending(x => x.CreatedAt).ToList();
        }

        public async Task AddAsync(UserNotification notification)
        {
            var items = await _storage.LoadAsync<UserNotification>(FileName);
            if (string.IsNullOrEmpty(notification.Id)) notification.Id = Guid.NewGuid().ToString("N");
            items.Add(notification);
            await _storage.SaveAsync(FileName, items);
        }

        public async Task MarkAllAsReadAsync(string userId)
        {
            var items = await _storage.LoadAsync<UserNotification>(FileName);
            foreach (var item in items.Where(x => x.UserId == userId))
            {
                item.IsRead = true;
            }
            await _storage.SaveAsync(FileName, items);
        }
    }
}
