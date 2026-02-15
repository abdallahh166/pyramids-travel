namespace PyramidsTravel.Application.Interfaces
{
    /// <summary>
    /// Blocklist for invalidated JWT (e.g. after logout). Implement with in-memory, Redis, or DB.
    /// </summary>
    public interface ITokenBlocklist
    {
        void Add(string jti);
        bool Contains(string jti);
    }
}
