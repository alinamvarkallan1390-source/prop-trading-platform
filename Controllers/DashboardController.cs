using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropTrading.Web.Interfaces;
using PropTrading.Web.Services;
using PropTrading.Web.ViewModels;

namespace PropTrading.Web.Controllers
{
    [Authorize]
    public class DashboardController : Controller
    {
        private readonly IAuthService _authService;
        private readonly IUserRepository _userRepo;
        private readonly ITradeRepository _tradeRepo;
        private readonly INotificationRepository _notifRepo;
        private readonly IChallengeRepository _challengeRepo;

        public DashboardController(
            IAuthService authService,
            IUserRepository userRepo,
            ITradeRepository tradeRepo,
            INotificationRepository notifRepo,
            IChallengeRepository challengeRepo)
        {
            _authService = authService;
            _userRepo = userRepo;
            _tradeRepo = tradeRepo;
            _notifRepo = notifRepo;
            _challengeRepo = challengeRepo;
        }

        public async Task<IActionResult> Index()
        {
            var user = await _authService.GetCurrentUserAsync(HttpContext);
            if (user == null) return RedirectToAction("Login", "Account");

            var trades = await _tradeRepo.GetByUserIdAsync(user.Id);
            var notifications = await _notifRepo.GetByUserIdAsync(user.Id);
            var challenge = await _challengeRepo.GetByIdAsync(user.ActiveChallengePlanId) 
                            ?? (await _challengeRepo.GetAllAsync()).FirstOrDefault();

            // Sample equity curve mock data
            var equityDates = new List<string> { "۱ تیر", "۵ تیر", "۱۰ تیر", "۱۵ تیر", "۲۰ تیر", "۲۵ تیر", "۳۰ تیر" };
            var baseBalance = user.InitialEquity > 0 ? user.InitialEquity : 50000;
            var equityValues = new List<decimal>
            {
                baseBalance,
                baseBalance + 800,
                baseBalance + 1200,
                baseBalance + 900,
                baseBalance + 2100,
                baseBalance + 2900,
                user.CurrentEquity > 0 ? user.CurrentEquity : baseBalance + 3820
            };

            var vm = new DashboardViewModel
            {
                User = user,
                Trades = trades,
                Notifications = notifications,
                ActivePlan = challenge ?? new Models.ChallengePlan(),
                EquityChartDates = equityDates,
                EquityChartValues = equityValues
            };

            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> MarkNotificationsRead()
        {
            var user = await _authService.GetCurrentUserAsync(HttpContext);
            if (user != null)
            {
                await _notifRepo.MarkAllAsReadAsync(user.Id);
            }
            return RedirectToAction("Index");
        }
    }
}
