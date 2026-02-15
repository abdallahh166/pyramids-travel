using System.Collections.Generic;
using System.Threading.Tasks;
using PyramidsTravel.Application.DTOs;

namespace PyramidsTravel.Application.Interfaces
{
    public interface IDestinationService
    {
        // Public endpoints
        Task<IEnumerable<DestinationDto>> GetActiveDestinationsAsync();
        Task<DestinationDto?> GetDestinationByIdAsync(int id);
        
        // Admin endpoints
        Task<IEnumerable<DestinationDto>> GetAllDestinationsAsync();
        Task<DestinationDto> CreateDestinationAsync(CreateUpdateDestinationDto dto);
        Task<DestinationDto?> UpdateDestinationAsync(int id, CreateUpdateDestinationDto dto);
        Task<bool> DeleteDestinationAsync(int id);
        Task<bool> ToggleDestinationActiveAsync(int id);
    }
}
