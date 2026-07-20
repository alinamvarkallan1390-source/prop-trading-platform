using Microsoft.AspNetCore.Authentication.Cookies;
using PropTrading.Web.Helpers;
using PropTrading.Web.Interfaces;
using PropTrading.Web.Middleware;
using PropTrading.Web.Repositories;
using PropTrading.Web.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();

// Authentication Configuration
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.LoginPath = "/Account/Login";
        options.LogoutPath = "/Account/Logout";
        options.AccessDeniedPath = "/Account/Login";
        options.Cookie.Name = "PropRaiserAuthCookie";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.ExpireTimeSpan = TimeSpan.FromDays(7);
    });

builder.Services.AddAuthorization();

// Data & Repositories DI (Clean Architecture - In-Memory / JSON Data Layer)
builder.Services.AddSingleton<JsonFileStorage>();
builder.Services.AddScoped<IChallengeRepository, JsonChallengeRepository>();
builder.Services.AddScoped<IUserRepository, JsonUserRepository>();
builder.Services.AddScoped<ITradeRepository, JsonTradeRepository>();
builder.Services.AddScoped<IContactRepository, JsonContactRepository>();
builder.Services.AddScoped<IFaqRepository, JsonFaqRepository>();
builder.Services.AddScoped<INewsRepository, JsonNewsRepository>();
builder.Services.AddScoped<ILeaderboardRepository, JsonLeaderboardRepository>();
builder.Services.AddScoped<ISiteSettingsRepository, JsonSiteSettingsRepository>();
builder.Services.AddScoped<INotificationRepository, JsonNotificationRepository>();

// Domain Services
builder.Services.AddScoped<IAuthService, AuthService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseMiddleware<SecurityHeadersMiddleware>();
app.UseMiddleware<GlobalExceptionMiddleware>();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.UseStaticFiles();

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();
