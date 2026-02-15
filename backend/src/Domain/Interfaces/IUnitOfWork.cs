using System;
using System.Threading.Tasks;
using PyramidsTravel.Domain.Entities;

namespace PyramidsTravel.Domain.Interfaces
{
    public interface IUnitOfWork : IDisposable
    {
        IPackageRepository Packages { get; }
        IRepository<Destination> Destinations { get; }
        IInquiryRepository Inquiries { get; }
        IRepository<User> Users { get; }
        IRepository<SystemSettings> SystemSettings { get; }
        IRepository<AuditLog> AuditLogs { get; }

        Task<int> SaveChangesAsync();
        Task BeginTransactionAsync();
        Task CommitTransactionAsync();
        Task RollbackTransactionAsync();
    }
}
