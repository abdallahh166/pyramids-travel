using System.Collections.Concurrent;
using PyramidsTravel.Application.Interfaces;

namespace PyramidsTravel.Infrastructure.Services
{
    /// <summary>
    /// In-memory blocklist for logged-out JWT. For production use Redis or persistent store.
    /// </summary>
    public class InMemoryTokenBlocklist : ITokenBlocklist
    {
        private readonly ConcurrentDictionary<string, byte> _jtiSet = new();

        public void Add(string jti)
        {
            _jtiSet.TryAdd(jti, 0);
        }

        public bool Contains(string jti)
        {
            return _jtiSet.ContainsKey(jti);
        }
    }
}
