using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PyramidsTravel.Domain.Entities;
using PyramidsTravel.Domain.Enums;
using PyramidsTravel.Domain.Interfaces;
using PyramidsTravel.Infrastructure.Data;

namespace PyramidsTravel.Infrastructure.Repositories
{
    public class InquiryRepository : Repository<Inquiry>, IInquiryRepository
    {
        public InquiryRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<(IEnumerable<Inquiry> Items, int TotalCount)> GetPagedAsync(
            int page,
            int pageSize,
            int? status = null,
            int? priority = null,
            int? assignedToUserId = null,
            int? packageId = null,
            string? searchTerm = null,
            DateTime? fromDate = null,
            DateTime? toDate = null)
        {
            var query = _dbSet
                .Include(i => i.Package)
                .Include(i => i.AssignedTo)
                .AsQueryable();

            if (status.HasValue && Enum.IsDefined(typeof(InquiryStatus), status.Value))
                query = query.Where(i => (int)i.Status == status.Value);
            if (priority.HasValue && Enum.IsDefined(typeof(InquiryPriority), priority.Value))
                query = query.Where(i => (int)i.Priority == priority.Value);
            if (assignedToUserId.HasValue)
                query = query.Where(i => i.AssignedToUserId == assignedToUserId.Value);
            if (packageId.HasValue)
                query = query.Where(i => i.PackageId == packageId.Value);
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                var term = searchTerm.ToLower();
                query = query.Where(i =>
                    i.FullName.ToLower().Contains(term) ||
                    i.Email.ToLower().Contains(term) ||
                    i.Phone.Contains(term) ||
                    (i.Subject != null && i.Subject.ToLower().Contains(term)) ||
                    i.Message.ToLower().Contains(term));
            }
            if (fromDate.HasValue)
                query = query.Where(i => i.CreatedAt >= fromDate.Value);
            if (toDate.HasValue)
                query = query.Where(i => i.CreatedAt <= toDate.Value);

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(i => i.Priority)
                .ThenByDescending(i => i.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public override async Task<Inquiry?> GetByIdAsync(int id)
        {
            return await _dbSet
                .Include(i => i.Package)
                .Include(i => i.AssignedTo)
                .FirstOrDefaultAsync(i => i.Id == id);
        }

        public override async Task<IEnumerable<Inquiry>> GetAllAsync()
        {
            return await _dbSet
                .Include(i => i.Package)
                .Include(i => i.AssignedTo)
                .ToListAsync();
        }

        public override async Task<IEnumerable<Inquiry>> FindAsync(Expression<System.Func<Inquiry, bool>> predicate)
        {
            return await _dbSet
                .Include(i => i.Package)
                .Include(i => i.AssignedTo)
                .Where(predicate)
                .ToListAsync();
        }

        public override async Task<Inquiry?> GetFirstOrDefaultAsync(Expression<System.Func<Inquiry, bool>> predicate)
        {
            return await _dbSet
                .Include(i => i.Package)
                .Include(i => i.AssignedTo)
                .FirstOrDefaultAsync(predicate);
        }
    }
}
