namespace PyramidsTravel.Application.Interfaces
{
    /// <summary>
    /// Store and validate refresh tokens. Implement with in-memory, Redis, or DB.
    /// </summary>
    public interface IRefreshTokenStore
    {
        void Store(int userId, string refreshToken, DateTime expiresAt);
        int? TryGetUserId(string refreshToken);
    }
}
