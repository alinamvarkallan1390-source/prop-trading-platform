using Microsoft.AspNetCore.Mvc;
using PropTrading.Web.DTOs;
using PropTrading.Web.Services;

namespace PropTrading.Web.Controllers
{
    public class AccountController : Controller
    {
        private readonly IAuthService _authService;

        public AccountController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpGet]
        public IActionResult Login(string? returnUrl = null)
        {
            ViewBag.ReturnUrl = returnUrl;
            return View(new LoginDto());
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Login(LoginDto dto, string? returnUrl = null)
        {
            if (!ModelState.IsValid) return View(dto);

            var user = await _authService.ValidateUserAsync(dto.Email, dto.Password);
            if (user == null)
            {
                ModelState.AddModelError(string.Empty, "ایمیل یا کلمه عبور وارد شده نادرست است.");
                return View(dto);
            }

            await _authService.SignInAsync(HttpContext, user, dto.RememberMe);

            if (!string.IsNullOrEmpty(returnUrl) && Url.IsLocalUrl(returnUrl))
            {
                return Redirect(returnUrl);
            }

            if (user.Role == "Admin")
            {
                return RedirectToAction("Index", "Admin");
            }

            return RedirectToAction("Index", "Dashboard");
        }

        [HttpGet]
        public IActionResult Register()
        {
            return View(new RegisterDto());
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            if (!ModelState.IsValid) return View(dto);

            var success = await _authService.RegisterAsync(dto);
            if (!success)
            {
                ModelState.AddModelError("Email", "این ایمیل قبلاً در سیستم ثبت شده است.");
                return View(dto);
            }

            var user = await _authService.ValidateUserAsync(dto.Email, dto.Password);
            if (user != null)
            {
                await _authService.SignInAsync(HttpContext, user, false);
            }

            TempData["SuccessMessage"] = "حساب کاربری شما با موفقیت ایجاد شد.";
            return RedirectToAction("Index", "Dashboard");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Logout()
        {
            await _authService.SignOutAsync(HttpContext);
            return RedirectToAction("Index", "Home");
        }
    }
}
