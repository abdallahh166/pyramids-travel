using System;
using System.Collections.Concurrent;
using PyramidsTravel.Application.Interfaces;

namespace PyramidsTravel.Infrastructure.Services
{
    /// <summary>
    /// In-memory refresh token store. For production use Redis or database.
    /// </summary>
    public class InMemoryRefreshTokenStore : IRefreshTokenStore
    {
        private readonly ConcurrentDictionary<string, (int UserId, DateTime ExpiresAt)> _tokens = new();

        public void Store(int userId, string refreshToken, DateTime expiresAt)
        {
            _tokens[refreshToken] = (userId, expiresAt);
        }

        public int? TryGetUserId(string refreshToken)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
                return null;

            if (!_tokens.TryGetValue(refreshToken, out var entry))
                return null;

            if (entry.ExpiresAt < DateTime.UtcNow)
            {
                _tokens.TryRemove(refreshToken, out _);
                return null;
            }

            return entry.UserId;
        }
    }
}
