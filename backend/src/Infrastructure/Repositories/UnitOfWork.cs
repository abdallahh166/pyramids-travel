using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore.Storage;
using PyramidsTravel.Domain.Entities;
using PyramidsTravel.Domain.Interfaces;
using PyramidsTravel.Infrastructure.Data;

namespace PyramidsTravel.Infrastructure.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ApplicationDbContext _context;
        private IDbContextTransaction? _transaction;

        public IPackageRepository Packages { get; }
        public IRepository<Destination> Destinations { get; }
        public IInquiryRepository Inquiries { get; }
        public IRepository<User> Users { get; }
        public IRepository<SystemSettings> SystemSettings { get; }
        public IRepository<AuditLog> AuditLogs { get; }

        public UnitOfWork(ApplicationDbContext context)
        {
            _context = context;
            Packages = new PackageRepository(_context);
            Destinations = new Repository<Destination>(_context);
            Inquiries = new InquiryRepository(_context);
            Users = new Repository<User>(_context);
            SystemSettings = new Repository<SystemSettings>(_context);
            AuditLogs = new Repository<AuditLog>(_context);
        }

        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public async Task BeginTransactionAsync()
        {
            _transaction = await _context.Database.BeginTransactionAsync();
        }

        public async Task CommitTransactionAsync()
        {
            if (_transaction != null)
            {
                await _transaction.CommitAsync();
                await _transaction.DisposeAsync();
                _transaction = null;
            }
        }

        public async Task RollbackTransactionAsync()
        {
            if (_transaction != null)
            {
                await _transaction.RollbackAsync();
                await _transaction.DisposeAsync();
                _transaction = null;
            }
        }

        public void Dispose()
        {
            _transaction?.Dispose();
            _context.Dispose();
        }
    }
}
