using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Serilog;
using PyramidsTravel.Infrastructure.Data;
using PyramidsTravel.Domain.Interfaces;
using PyramidsTravel.Infrastructure.Repositories;
using PyramidsTravel.Application.Interfaces;
using PyramidsTravel.Application.Services;
using PyramidsTravel.Application.Mappings;
using FluentValidation;
using FluentValidation.AspNetCore;
using PyramidsTravel.API.Middleware;
using PyramidsTravel.Application.Validators;
using PyramidsTravel.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

// Serilog Configuration
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .CreateLogger();
builder.Host.UseSerilog();

// Database
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JWT");
var secretKey = jwtSettings["SecretKey"] ?? throw new InvalidOperationException("JWT SecretKey is not configured");

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(secretKey))
        };
    });

builder.Services.AddAuthorization();

// AutoMapper
builder.Services.AddAutoMapper(typeof(MappingProfile));

// Services & Repositories
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<IPackageService, PackageService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IInquiryService, InquiryService>();
builder.Services.AddScoped<IDestinationService, DestinationService>();

// Token blocklist and refresh token store (in-memory; use Redis/DB in production)
builder.Services.AddSingleton<ITokenBlocklist, InMemoryTokenBlocklist>();
builder.Services.AddSingleton<IRefreshTokenStore, InMemoryRefreshTokenStore>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:8080", "http://localhost:3000", "https://your-production-domain.com")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });

// Validation error response: return ApiResponse with ValidationErrors (field -> messages) for frontend
builder.Services.Configure<Microsoft.AspNetCore.Mvc.ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var errors = new Dictionary<string, string[]>(StringComparer.OrdinalIgnoreCase);
        foreach (var key in context.ModelState.Keys)
            {
                var state = context.ModelState[key];
                if (state?.Errors.Count > 0)
                {
                    var fieldName = key.Contains('.') ? key.Split('.').Last() : key;
                    var camel = fieldName.Length > 1
                        ? char.ToLowerInvariant(fieldName[0]) + fieldName[1..]
                        : fieldName.ToLowerInvariant();
                    errors[camel] = state.Errors.Select(e => e.ErrorMessage).ToArray();
                }
            }
        var response = PyramidsTravel.Application.DTOs.ApiResponse<object>.ErrorResult(
            "Validation failed",
            null,
            new Dictionary<string, string[]>(errors));
        return new Microsoft.AspNetCore.Mvc.BadRequestObjectResult(response);
    };
});

// Lowercase URLs for strict REST (e.g. /api/v1/packages not /api/v1/Packages)
builder.Services.Configure<Microsoft.AspNetCore.Routing.RouteOptions>(options =>
{
    options.LowercaseUrls = true;
    options.LowercaseQueryStrings = true;
});

// FluentValidation - enable automatic validation on controller actions
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<PyramidsTravel.Application.Validators.LoginDtoValidator>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "Pyramids Travel API",
        Version = "v1",
        Description = "API for Pyramids Travel Agency"
    });
    
    // Add JWT authentication to Swagger
    c.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Enter 'Bearer' [space] and then your token",
        Name = "Authorization",
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    
    c.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.UseHttpsRedirection();

// Serve static files for uploads
app.UseStaticFiles();

// Global Exception Handler
app.UseMiddleware<GlobalExceptionMiddleware>();

app.UseAuthentication();
app.UseMiddleware<TokenBlocklistMiddleware>();
app.UseAuthorization();
app.MapControllers();

app.Run();
