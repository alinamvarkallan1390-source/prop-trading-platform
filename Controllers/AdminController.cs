using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropTrading.Web.DTOs;
using PropTrading.Web.Interfaces;
using PropTrading.Web.Models;
using PropTrading.Web.ViewModels;

namespace PropTrading.Web.Controllers
{
    [Authorize(Roles = "Admin")]
    public class AdminController : Controller
    {
        private readonly IUserRepository _userRepo;
        private readonly IChallengeRepository _challengeRepo;
        private readonly INewsRepository _newsRepo;
        private readonly IFaqRepository _faqRepo;
        private readonly IContactRepository _contactRepo;
        private readonly ISiteSettingsRepository _settingsRepo;

        public AdminController(
            IUserRepository userRepo,
            IChallengeRepository challengeRepo,
            INewsRepository newsRepo,
            IFaqRepository faqRepo,
            IContactRepository contactRepo,
            ISiteSettingsRepository settingsRepo)
        {
            _userRepo = userRepo;
            _challengeRepo = challengeRepo;
            _newsRepo = newsRepo;
            _faqRepo = faqRepo;
            _contactRepo = contactRepo;
            _settingsRepo = settingsRepo;
        }

        public async Task<IActionResult> Index()
        {
            var users = await _userRepo.GetAllAsync();
            var challenges = await _challengeRepo.GetAllAsync();
            var news = await _newsRepo.GetAllAsync();
            var messages = await _contactRepo.GetAllAsync();
            var settings = await _settingsRepo.GetAsync();

            var vm = new AdminDashboardViewModel
            {
                TotalUsersCount = users.Count,
                TotalChallengesCount = challenges.Count,
                UnreadContactCount = messages.Count(m => !m.IsRead),
                TotalNewsCount = news.Count,
                RecentMessages = messages.Take(5).ToList(),
                ActiveChallenges = challenges.Where(c => c.IsActive).ToList(),
                Settings = settings
            };

            return View(vm);
        }

        #region Users CRUD
        public async Task<IActionResult> Users()
        {
            var users = await _userRepo.GetAllAsync();
            return View(users);
        }

        [HttpGet]
        public async Task<IActionResult> EditUser(string id)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null) return NotFound();

            var dto = new UserAdminDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                Role = user.Role,
                ActiveChallengePlanId = user.ActiveChallengePlanId,
                AccountBalance = user.AccountBalance,
                ChallengeStage = user.ChallengeStage
            };

            return View(dto);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> EditUser(UserAdminDto dto)
        {
            if (!ModelState.IsValid) return View(dto);

            var user = await _userRepo.GetByIdAsync(dto.Id);
            if (user == null) return NotFound();

            user.FullName = dto.FullName;
            user.Email = dto.Email;
            user.PhoneNumber = dto.PhoneNumber;
            user.Role = dto.Role;
            user.ActiveChallengePlanId = dto.ActiveChallengePlanId;
            user.AccountBalance = dto.AccountBalance;
            user.ChallengeStage = dto.ChallengeStage;

            await _userRepo.UpdateAsync(user);
            TempData["SuccessMessage"] = "کاربر با موفقیت بروزرسانی شد.";
            return RedirectToAction("Users");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteUser(string id)
        {
            await _userRepo.DeleteAsync(id);
            TempData["SuccessMessage"] = "کاربر حذف شد.";
            return RedirectToAction("Users");
        }
        #endregion

        #region Challenges CRUD
        public async Task<IActionResult> Challenges()
        {
            var challenges = await _challengeRepo.GetAllAsync();
            return View(challenges);
        }

        [HttpGet]
        public IActionResult CreateChallenge()
        {
            return View(new ChallengeAdminDto());
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> CreateChallenge(ChallengeAdminDto dto)
        {
            if (!ModelState.IsValid) return View(dto);

            var plan = new ChallengePlan
            {
                Id = Guid.NewGuid().ToString("N"),
                Name = dto.Name,
                AccountSize = dto.AccountSize,
                Price = dto.Price,
                ProfitTargetPhase1 = dto.ProfitTargetPhase1,
                ProfitTargetPhase2 = dto.ProfitTargetPhase2,
                MaxDrawdown = dto.MaxDrawdown,
                MaxDailyLoss = dto.MaxDailyLoss,
                TradingPeriod = dto.TradingPeriod,
                ProfitSplit = dto.ProfitSplit,
                Leverage = dto.Leverage,
                IsActive = dto.IsActive,
                Features = dto.FeaturesText?.Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList() ?? new List<string>()
            };

            await _challengeRepo.AddAsync(plan);
            TempData["SuccessMessage"] = "پلن چالش جدید ایجاد شد.";
            return RedirectToAction("Challenges");
        }

        [HttpGet]
        public async Task<IActionResult> EditChallenge(string id)
        {
            var plan = await _challengeRepo.GetByIdAsync(id);
            if (plan == null) return NotFound();

            var dto = new ChallengeAdminDto
            {
                Id = plan.Id,
                Name = plan.Name,
                AccountSize = plan.AccountSize,
                Price = plan.Price,
                ProfitTargetPhase1 = plan.ProfitTargetPhase1,
                ProfitTargetPhase2 = plan.ProfitTargetPhase2,
                MaxDrawdown = plan.MaxDrawdown,
                MaxDailyLoss = plan.MaxDailyLoss,
                TradingPeriod = plan.TradingPeriod,
                ProfitSplit = plan.ProfitSplit,
                Leverage = plan.Leverage,
                IsActive = plan.IsActive,
                FeaturesText = string.Join("\n", plan.Features)
            };

            return View(dto);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> EditChallenge(ChallengeAdminDto dto)
        {
            if (!ModelState.IsValid) return View(dto);

            var plan = await _challengeRepo.GetByIdAsync(dto.Id);
            if (plan == null) return NotFound();

            plan.Name = dto.Name;
            plan.AccountSize = dto.AccountSize;
            plan.Price = dto.Price;
            plan.ProfitTargetPhase1 = dto.ProfitTargetPhase1;
            plan.ProfitTargetPhase2 = dto.ProfitTargetPhase2;
            plan.MaxDrawdown = dto.MaxDrawdown;
            plan.MaxDailyLoss = dto.MaxDailyLoss;
            plan.TradingPeriod = dto.TradingPeriod;
            plan.ProfitSplit = dto.ProfitSplit;
            plan.Leverage = dto.Leverage;
            plan.IsActive = dto.IsActive;
            plan.Features = dto.FeaturesText?.Split('\n', StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList() ?? new List<string>();

            await _challengeRepo.UpdateAsync(plan);
            TempData["SuccessMessage"] = "چالش بروزرسانی شد.";
            return RedirectToAction("Challenges");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteChallenge(string id)
        {
            await _challengeRepo.DeleteAsync(id);
            TempData["SuccessMessage"] = "چالش حذف شد.";
            return RedirectToAction("Challenges");
        }
        #endregion

        #region Messages CRUD
        public async Task<IActionResult> Messages()
        {
            var messages = await _contactRepo.GetAllAsync();
            return View(messages);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> MarkMessageRead(string id)
        {
            await _contactRepo.MarkAsReadAsync(id);
            TempData["SuccessMessage"] = "وضعیت پیام به خوانده شده تغییر یافت.";
            return RedirectToAction("Messages");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteMessage(string id)
        {
            await _contactRepo.DeleteAsync(id);
            TempData["SuccessMessage"] = "پیام حذف شد.";
            return RedirectToAction("Messages");
        }
        #endregion

        #region News CRUD
        public async Task<IActionResult> News()
        {
            var news = await _newsRepo.GetAllAsync();
            return View(news);
        }

        [HttpGet]
        public IActionResult CreateNews()
        {
            return View(new NewsAdminDto());
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> CreateNews(NewsAdminDto dto)
        {
            if (!ModelState.IsValid) return View(dto);

            var news = new NewsItem
            {
                Title = dto.Title,
                Summary = dto.Summary,
                Content = dto.Content,
                Category = dto.Category,
                ImageUrl = string.IsNullOrWhiteSpace(dto.ImageUrl) ? "/images/news-placeholder.jpg" : dto.ImageUrl,
                IsPublished = dto.IsPublished,
                PublishedAt = DateTime.UtcNow,
                Author = "مدیر سیستم"
            };

            await _newsRepo.AddAsync(news);
            TempData["SuccessMessage"] = "خبر جدید ایجاد شد.";
            return RedirectToAction("News");
        }

        [HttpGet]
        public async Task<IActionResult> EditNews(string id)
        {
            var item = await _newsRepo.GetByIdAsync(id);
            if (item == null) return NotFound();

            var dto = new NewsAdminDto
            {
                Id = item.Id,
                Title = item.Title,
                Summary = item.Summary,
                Content = item.Content,
                Category = item.Category,
                ImageUrl = item.ImageUrl,
                IsPublished = item.IsPublished
            };

            return View(dto);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> EditNews(NewsAdminDto dto)
        {
            if (!ModelState.IsValid) return View(dto);

            var news = await _newsRepo.GetByIdAsync(dto.Id);
            if (news == null) return NotFound();

            news.Title = dto.Title;
            news.Summary = dto.Summary;
            news.Content = dto.Content;
            news.Category = dto.Category;
            news.ImageUrl = dto.ImageUrl;
            news.IsPublished = dto.IsPublished;

            await _newsRepo.UpdateAsync(news);
            TempData["SuccessMessage"] = "خبر با موفقیت ویرایش شد.";
            return RedirectToAction("News");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteNews(string id)
        {
            await _newsRepo.DeleteAsync(id);
            TempData["SuccessMessage"] = "خبر حذف شد.";
            return RedirectToAction("News");
        }
        #endregion

        #region FAQ CRUD
        public async Task<IActionResult> Faqs()
        {
            var faqs = await _faqRepo.GetAllAsync();
            return View(faqs);
        }

        [HttpGet]
        public IActionResult CreateFaq()
        {
            return View(new FaqAdminDto());
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> CreateFaq(FaqAdminDto dto)
        {
            if (!ModelState.IsValid) return View(dto);

            var faq = new FaqItem
            {
                Question = dto.Question,
                Answer = dto.Answer,
                Category = dto.Category,
                Order = dto.Order,
                IsActive = dto.IsActive
            };

            await _faqRepo.AddAsync(faq);
            TempData["SuccessMessage"] = "سوال متداول ایجاد شد.";
            return RedirectToAction("Faqs");
        }

        [HttpGet]
        public async Task<IActionResult> EditFaq(string id)
        {
            var item = await _faqRepo.GetByIdAsync(id);
            if (item == null) return NotFound();

            var dto = new FaqAdminDto
            {
                Id = item.Id,
                Question = item.Question,
                Answer = item.Answer,
                Category = item.Category,
                Order = item.Order,
                IsActive = item.IsActive
            };

            return View(dto);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> EditFaq(FaqAdminDto dto)
        {
            if (!ModelState.IsValid) return View(dto);

            var item = await _faqRepo.GetByIdAsync(dto.Id);
            if (item == null) return NotFound();

            item.Question = dto.Question;
            item.Answer = dto.Answer;
            item.Category = dto.Category;
            item.Order = dto.Order;
            item.IsActive = dto.IsActive;

            await _faqRepo.UpdateAsync(item);
            TempData["SuccessMessage"] = "سوال متداول ویرایش شد.";
            return RedirectToAction("Faqs");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteFaq(string id)
        {
            await _faqRepo.DeleteAsync(id);
            TempData["SuccessMessage"] = "سوال حذف شد.";
            return RedirectToAction("Faqs");
        }
        #endregion

        #region Settings
        [HttpGet]
        public async Task<IActionResult> Settings()
        {
            var settings = await _settingsRepo.GetAsync();
            return View(settings);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Settings(SiteSettings settings)
        {
            if (!ModelState.IsValid) return View(settings);

            await _settingsRepo.UpdateAsync(settings);
            TempData["SuccessMessage"] = "تنظیمات عمومی سایت با موفقیت بروزرسانی گردید.";
            return RedirectToAction("Settings");
        }
        #endregion
    }
}
