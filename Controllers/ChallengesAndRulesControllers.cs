using Microsoft.AspNetCore.Mvc;
using PropTrading.Web.Interfaces;
using PropTrading.Web.ViewModels;

namespace PropTrading.Web.Controllers
{
    public class ChallengesController : Controller
    {
        private readonly IChallengeRepository _challengeRepo;
        private readonly ISiteSettingsRepository _settingsRepo;

        public ChallengesController(IChallengeRepository challengeRepo, ISiteSettingsRepository settingsRepo)
        {
            _challengeRepo = challengeRepo;
            _settingsRepo = settingsRepo;
        }

        public async Task<IActionResult> Index()
        {
            var challenges = (await _challengeRepo.GetAllAsync()).Where(c => c.IsActive).ToList();
            var settings = await _settingsRepo.GetAsync();

            var vm = new ChallengesPageViewModel
            {
                Challenges = challenges,
                Settings = settings
            };

            return View(vm);
        }

        public async Task<IActionResult> Detail(string id)
        {
            var challenge = await _challengeRepo.GetByIdAsync(id);
            if (challenge == null) return NotFound();

            return View(challenge);
        }
    }

    public class RulesController : Controller
    {
        private readonly ISiteSettingsRepository _settingsRepo;

        public RulesController(ISiteSettingsRepository settingsRepo)
        {
            _settingsRepo = settingsRepo;
        }

        public async Task<IActionResult> Index()
        {
            var settings = await _settingsRepo.GetAsync();
            var vm = new RulesPageViewModel
            {
                Settings = settings
            };
            return View(vm);
        }
    }
}
