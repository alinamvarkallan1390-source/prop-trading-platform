using Microsoft.AspNetCore.Mvc;
using PropTrading.Web.DTOs;
using PropTrading.Web.Interfaces;
using PropTrading.Web.Models;
using PropTrading.Web.ViewModels;

namespace PropTrading.Web.Controllers
{
    public class LeaderboardController : Controller
    {
        private readonly ILeaderboardRepository _leaderboardRepo;

        public LeaderboardController(ILeaderboardRepository leaderboardRepo)
        {
            _leaderboardRepo = leaderboardRepo;
        }

        public async Task<IActionResult> Index(string? search)
        {
            var traders = await _leaderboardRepo.GetAllAsync();
            if (!string.IsNullOrWhiteSpace(search))
            {
                traders = traders.Where(t => t.TraderName.Contains(search, StringComparison.OrdinalIgnoreCase) 
                                           || t.Country.Contains(search, StringComparison.OrdinalIgnoreCase)).ToList();
            }

            var vm = new LeaderboardViewModel
            {
                Traders = traders,
                SearchTerm = search ?? string.Empty
            };

            return View(vm);
        }
    }

    public class AboutController : Controller
    {
        private readonly ISiteSettingsRepository _settingsRepo;

        public AboutController(ISiteSettingsRepository settingsRepo)
        {
            _settingsRepo = settingsRepo;
        }

        public async Task<IActionResult> Index()
        {
            var settings = await _settingsRepo.GetAsync();
            var vm = new AboutPageViewModel
            {
                Settings = settings
            };
            return View(vm);
        }
    }

    public class ContactController : Controller
    {
        private readonly ISiteSettingsRepository _settingsRepo;
        private readonly IContactRepository _contactRepo;

        public ContactController(ISiteSettingsRepository settingsRepo, IContactRepository contactRepo)
        {
            _settingsRepo = settingsRepo;
            _contactRepo = contactRepo;
        }

        [HttpGet]
        public async Task<IActionResult> Index()
        {
            var settings = await _settingsRepo.GetAsync();
            var vm = new ContactPageViewModel
            {
                Settings = settings,
                Form = new ContactFormDto()
            };
            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Index(ContactPageViewModel model)
        {
            var settings = await _settingsRepo.GetAsync();
            model.Settings = settings;

            if (!ModelState.IsValid)
            {
                return View(model);
            }

            var message = new ContactMessage
            {
                FullName = model.Form.FullName,
                Email = model.Form.Email,
                Phone = model.Form.Phone,
                Subject = model.Form.Subject,
                Message = model.Form.Message,
                CreatedAt = DateTime.UtcNow,
                IsRead = false,
                ReplyStatus = "در انتظار بررسی"
            };

            await _contactRepo.AddAsync(message);
            model.SuccessMessageSent = true;
            model.Form = new ContactFormDto(); // Reset form

            TempData["SuccessMessage"] = "پیام شما با موفقیت ثبت شد. کارشناسان ما به زودی با شما تماس خواهند گرفت.";
            return View(model);
        }
    }
}
