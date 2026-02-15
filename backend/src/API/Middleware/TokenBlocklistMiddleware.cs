using System.IdentityModel.Tokens.Jwt;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;

namespace PyramidsTravel.API.Middleware
{
    /// <summary>
    /// Returns 401 if the current JWT has been blocklisted (e.g. after logout).
    /// </summary>
    public class TokenBlocklistMiddleware
    {
        private readonly RequestDelegate _next;

        public TokenBlocklistMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context, ITokenBlocklist blocklist)
        {
            if (context.User.Identity?.IsAuthenticated == true)
            {
                var jti = context.User.FindFirst(JwtRegisteredClaimNames.Jti)?.Value;
                if (!string.IsNullOrEmpty(jti) && blocklist.Contains(jti))
                {
                    context.Response.StatusCode = 401;
                    context.Response.ContentType = "application/json";
                    var response = ApiResponse<object>.ErrorResult("Token has been revoked.");
                    await context.Response.WriteAsync(JsonSerializer.Serialize(response, new JsonSerializerOptions
                    {
                        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
                    }));
                    return;
                }
            }

            await _next(context);
        }
    }
}
