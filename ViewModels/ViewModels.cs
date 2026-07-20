using PropTrading.Web.Models;
using PropTrading.Web.DTOs;

namespace PropTrading.Web.ViewModels
{
    public class HomeViewModel
    {
        public SiteSettings Settings { get; set; } = new SiteSettings();
        public List<ChallengePlan> Challenges { get; set; } = new List<ChallengePlan>();
        public List<FaqItem> Faqs { get; set; } = new List<FaqItem>();
        public List<NewsItem> LatestNews { get; set; } = new List<NewsItem>();
        public List<LeaderboardUser> TopTraders { get; set; } = new List<LeaderboardUser>();
    }

    public class ChallengesPageViewModel
    {
        public List<ChallengePlan> Challenges { get; set; } = new List<ChallengePlan>();
        public SiteSettings Settings { get; set; } = new SiteSettings();
    }

    public class RulesPageViewModel
    {
        public SiteSettings Settings { get; set; } = new SiteSettings();
    }

    public class DashboardViewModel
    {
        public UserProfile User { get; set; } = new UserProfile();
        public List<TradeItem> Trades { get; set; } = new List<TradeItem>();
        public List<UserNotification> Notifications { get; set; } = new List<UserNotification>();
        public ChallengePlan ActivePlan { get; set; } = new ChallengePlan();
        
        // Chart Data
        public List<string> EquityChartDates { get; set; } = new List<string>();
        public List<decimal> EquityChartValues { get; set; } = new List<decimal>();
    }

    public class LeaderboardViewModel
    {
        public List<LeaderboardUser> Traders { get; set; } = new List<LeaderboardUser>();
        public string SearchTerm { get; set; } = string.Empty;
    }

    public class AboutPageViewModel
    {
        public SiteSettings Settings { get; set; } = new SiteSettings();
    }

    public class ContactPageViewModel
    {
        public SiteSettings Settings { get; set; } = new SiteSettings();
        public ContactFormDto Form { get; set; } = new ContactFormDto();
        public bool SuccessMessageSent { get; set; } = false;
    }

    public class AdminDashboardViewModel
    {
        public int TotalUsersCount { get; set; }
        public int TotalChallengesCount { get; set; }
        public int UnreadContactCount { get; set; }
        public int TotalNewsCount { get; set; }
        public List<ContactMessage> RecentMessages { get; set; } = new List<ContactMessage>();
        public List<ChallengePlan> ActiveChallenges { get; set; } = new List<ChallengePlan>();
        public SiteSettings Settings { get; set; } = new SiteSettings();
    }
}
