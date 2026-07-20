namespace PropTrading.Web.Models
{
    public class ChallengePlan
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string Name { get; set; } = string.Empty;
        public decimal AccountSize { get; set; }
        public decimal Price { get; set; }
        public decimal ProfitTargetPhase1 { get; set; } = 8.0m;
        public decimal ProfitTargetPhase2 { get; set; } = 5.0m;
        public decimal MaxDrawdown { get; set; } = 10.0m;
        public decimal MaxDailyLoss { get; set; } = 5.0m;
        public string TradingPeriod { get; set; } = "نامحدود";
        public string ProfitSplit { get; set; } = "تا ۹۰٪";
        public string Leverage { get; set; } = "1:100";
        public int MinTradingDays { get; set; } = 0;
        public bool IsActive { get; set; } = true;
        public List<string> Features { get; set; } = new List<string>();
    }

    public class UserProfile
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Role { get; set; } = "User"; // User or Admin
        public string ActiveChallengePlanId { get; set; } = string.Empty;
        public string ActiveChallengeName { get; set; } = string.Empty;
        public decimal AccountBalance { get; set; }
        public decimal InitialEquity { get; set; }
        public decimal CurrentEquity { get; set; }
        public double ProfitPercentage { get; set; }
        public string ChallengeStage { get; set; } = "مرحله ۱ (ارزیابی)";
        public int TotalTrades { get; set; }
        public double WinRate { get; set; }
        public string AvatarUrl { get; set; } = "/images/default-avatar.png";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }

    public class TradeItem
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string UserId { get; set; } = string.Empty;
        public string Symbol { get; set; } = string.Empty;
        public string Type { get; set; } = "Buy"; // Buy or Sell
        public decimal Volume { get; set; }
        public decimal OpenPrice { get; set; }
        public decimal ClosePrice { get; set; }
        public decimal ProfitLoss { get; set; }
        public DateTime OpenTime { get; set; }
        public DateTime CloseTime { get; set; }
        public string Status { get; set; } = "Closed";
    }

    public class ContactMessage
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Subject { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsRead { get; set; } = false;
        public string ReplyStatus { get; set; } = "در انتظار بررسی";
    }

    public class FaqItem
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string Question { get; set; } = string.Empty;
        public string Answer { get; set; } = string.Empty;
        public string Category { get; set; } = "عمومی";
        public int Order { get; set; } = 0;
        public bool IsActive { get; set; } = true;
    }

    public class NewsItem
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string Title { get; set; } = string.Empty;
        public string Summary { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string Category { get; set; } = "اخبار بازار";
        public string ImageUrl { get; set; } = "/images/news-placeholder.jpg";
        public DateTime PublishedAt { get; set; } = DateTime.UtcNow;
        public string Author { get; set; } = "تیم تحلیل";
        public bool IsPublished { get; set; } = true;
    }

    public class LeaderboardUser
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public int Rank { get; set; }
        public string TraderName { get; set; } = string.Empty;
        public string Country { get; set; } = "ایران";
        public decimal AccountSize { get; set; }
        public double ProfitPercentage { get; set; }
        public decimal TotalProfit { get; set; }
        public double WinRate { get; set; }
        public string AvatarUrl { get; set; } = "/images/default-avatar.png";
    }

    public class SiteSettings
    {
        public string SiteName { get; set; } = "PropRaiser | سیستم جامع تامین سرمایه ترید";
        public string HeroTitle { get; set; } = "تامین سرمایه معامله‌گری بدون ریسک شخصی";
        public string HeroSubtitle { get; set; } = "تا سقف $۲۰۰,۰۰۰ سرمایه واقعی دریافت کنید و تا ۹۰٪ از سود معاملات خود را برداشت کنید. قوانین شفاف، رشد سریع و پشتیبانی ۲۴/۷.";
        public string ContactEmail { get; set; } = "support@prop-raiser.ir";
        public string ContactPhone { get; set; } = "۰۲۱-۹۱۰۹۸۸۷۷";
        public string Address { get; set; } = "تهران، میدان ونک، برج نگار، طبقه ۱۲";
        public string TelegramChannel { get; set; } = "https://t.me/prop_raiser_fa";
        public string InstagramPage { get; set; } = "https://instagram.com/prop_raiser";
        public decimal TotalPayouts { get; set; } = 4850000;
        public int TotalTraders { get; set; } = 12450;
        public int PassedChallenges { get; set; } = 8920;
        public double AveragePayoutDays { get; set; } = 8.5; // hours or hours avg
    }

    public class UserNotification
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string UserId { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string Type { get; set; } = "Info"; // Info, Success, Warning
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsRead { get; set; } = false;
    }
}
