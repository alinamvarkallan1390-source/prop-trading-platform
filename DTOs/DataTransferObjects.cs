using System.ComponentModel.DataAnnotations;

namespace PropTrading.Web.DTOs
{
    public class ContactFormDto
    {
        [Required(ErrorMessage = "نام و نام خانوادگی الزامی است")]
        [StringLength(100, ErrorMessage = "نام نباید بیشتر از ۱۰۰ کاراکتر باشد")]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "آدرس ایمیل الزامی است")]
        [EmailAddress(ErrorMessage = "فرمت ایمیل نامعتبر است")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "شماره تماس الزامی است")]
        [RegularExpression(@"^09\d{9}$", ErrorMessage = "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود")]
        public string Phone { get; set; } = string.Empty;

        [Required(ErrorMessage = "موضوع پیام الزامی است")]
        [StringLength(150, ErrorMessage = "موضوع نباید بیشتر از ۱۵۰ کاراکتر باشد")]
        public string Subject { get; set; } = string.Empty;

        [Required(ErrorMessage = "متن پیام الزامی است")]
        [StringLength(2000, ErrorMessage = "پیام نباید بیشتر از ۲۰۰۰ کاراکتر باشد")]
        public string Message { get; set; } = string.Empty;
    }

    public class LoginDto
    {
        [Required(ErrorMessage = "ایمیل الزامی است")]
        [EmailAddress(ErrorMessage = "فرمت ایمیل نامعتبر است")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "کلمه عبور الزامی است")]
        [MinLength(6, ErrorMessage = "کلمه عبور حداقل ۶ کاراکتر است")]
        public string Password { get; set; } = string.Empty;

        public bool RememberMe { get; set; }
    }

    public class RegisterDto
    {
        [Required(ErrorMessage = "نام و نام خانوادگی الزامی است")]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "ایمیل الزامی است")]
        [EmailAddress(ErrorMessage = "ایمیل معتبر وارد کنید")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "شماره موبایل الزامی است")]
        [RegularExpression(@"^09\d{9}$", ErrorMessage = "شماره موبایل معتبر وارد کنید")]
        public string PhoneNumber { get; set; } = string.Empty;

        [Required(ErrorMessage = "کلمه عبور الزامی است")]
        [MinLength(6, ErrorMessage = "کلمه عبور حداقل باید ۶ کاراکتر باشد")]
        public string Password { get; set; } = string.Empty;

        [Compare("Password", ErrorMessage = "تکرار کلمه عبور با کلمه عبور مطابقت ندارد")]
        public string ConfirmPassword { get; set; } = string.Empty;
    }

    public class ChallengeAdminDto
    {
        public string Id { get; set; } = string.Empty;

        [Required(ErrorMessage = "عنوان چالش الزامی است")]
        public string Name { get; set; } = string.Empty;

        [Range(100, 1000000, ErrorMessage = "حجم حساب باید بین ۱۰۰ تا ۱,۰۰۰,۰۰۰ دلار باشد")]
        public decimal AccountSize { get; set; }

        [Range(0, 50000, ErrorMessage = "قیمت معتبر وارد کنید")]
        public decimal Price { get; set; }

        public decimal ProfitTargetPhase1 { get; set; }
        public decimal ProfitTargetPhase2 { get; set; }
        public decimal MaxDrawdown { get; set; }
        public decimal MaxDailyLoss { get; set; }
        public string TradingPeriod { get; set; } = "نامحدود";
        public string ProfitSplit { get; set; } = "تا ۹۰٪";
        public string Leverage { get; set; } = "1:100";
        public bool IsActive { get; set; } = true;
        public string FeaturesText { get; set; } = string.Empty; // Newline separated
    }

    public class UserAdminDto
    {
        public string Id { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Role { get; set; } = "User";
        public string ActiveChallengePlanId { get; set; } = string.Empty;
        public decimal AccountBalance { get; set; }
        public string ChallengeStage { get; set; } = "مرحله ۱";
    }

    public class NewsAdminDto
    {
        public string Id { get; set; } = string.Empty;
        [Required] public string Title { get; set; } = string.Empty;
        [Required] public string Summary { get; set; } = string.Empty;
        [Required] public string Content { get; set; } = string.Empty;
        public string Category { get; set; } = "اخبار عمومی";
        public string ImageUrl { get; set; } = "/images/news-placeholder.jpg";
        public bool IsPublished { get; set; } = true;
    }

    public class FaqAdminDto
    {
        public string Id { get; set; } = string.Empty;
        [Required] public string Question { get; set; } = string.Empty;
        [Required] public string Answer { get; set; } = string.Empty;
        public string Category { get; set; } = "عمومی";
        public int Order { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
