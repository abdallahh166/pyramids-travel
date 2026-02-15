using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using PyramidsTravel.Domain.Entities;

namespace PyramidsTravel.Domain.Interfaces
{
    public interface IInquiryRepository : IRepository<Inquiry>
    {
        Task<(IEnumerable<Inquiry> Items, int TotalCount)> GetPagedAsync(
            int page,
            int pageSize,
            int? status = null,
            int? priority = null,
            int? assignedToUserId = null,
            int? packageId = null,
            string? searchTerm = null,
            DateTime? fromDate = null,
            DateTime? toDate = null);
    }
}
