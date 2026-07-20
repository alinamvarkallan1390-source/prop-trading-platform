using Microsoft.AspNetCore.Mvc;
using PropTrading.Web.Interfaces;
using PropTrading.Web.ViewModels;

namespace PropTrading.Web.Controllers
{
    public class HomeController : Controller
    {
        private readonly ISiteSettingsRepository _settingsRepo;
        private readonly IChallengeRepository _challengeRepo;
        private readonly IFaqRepository _faqRepo;
        private readonly INewsRepository _newsRepo;
        private readonly ILeaderboardRepository _leaderboardRepo;

        public HomeController(
            ISiteSettingsRepository settingsRepo,
            IChallengeRepository challengeRepo,
            IFaqRepository faqRepo,
            INewsRepository newsRepo,
            ILeaderboardRepository leaderboardRepo)
        {
            _settingsRepo = settingsRepo;
            _challengeRepo = challengeRepo;
            _faqRepo = faqRepo;
            _newsRepo = newsRepo;
            _leaderboardRepo = leaderboardRepo;
        }

        public async Task<IActionResult> Index()
        {
            var settings = await _settingsRepo.GetAsync();
            var challenges = (await _challengeRepo.GetAllAsync()).Where(c => c.IsActive).ToList();
            var faqs = (await _faqRepo.GetAllAsync()).Where(f => f.IsActive).Take(6).ToList();
            var news = (await _newsRepo.GetAllAsync()).Where(n => n.IsPublished).Take(3).ToList();
            var topTraders = (await _leaderboardRepo.GetAllAsync()).Take(5).ToList();

            var viewModel = new HomeViewModel
            {
                Settings = settings,
                Challenges = challenges,
                Faqs = faqs,
                LatestNews = news,
                TopTraders = topTraders
            };

            return View(viewModel);
        }

        [Route("robots.txt")]
        public IActionResult RobotsTxt()
        {
            var domain = $"{Request.Scheme}://{Request.Host}";
            var content = $"User-agent: *\nAllow: /\nDisallow: /Admin/\nDisallow: /Account/\nSitemap: {domain}/sitemap.xml\n";
            return Content(content, "text/plain");
        }

        [Route("sitemap.xml")]
        public IActionResult SitemapXml()
        {
            var domain = $"{Request.Scheme}://{Request.Host}";
            var urls = new[]
            {
                "",
                "/Challenges",
                "/Rules",
                "/Leaderboard",
                "/About",
                "/Contact"
            };

            var xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
            xml += "<urlset xmlns=\"http://www.sitemapindex.org/schemas/sitemap/0.9\">\n";

            foreach (var url in urls)
            {
                xml += $"  <url>\n    <loc>{domain}{url}</loc>\n    <lastmod>{DateTime.UtcNow:yyyy-MM-dd}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n";
            }

            xml += "</urlset>";
            return Content(xml, "application/xml");
        }

        public IActionResult Error404()
        {
            return View();
        }

        public IActionResult Error500()
        {
            return View();
        }
    }
}
