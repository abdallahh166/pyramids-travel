using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.Extensions.Logging;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;
using PyramidsTravel.Domain.Entities;
using PyramidsTravel.Domain.Interfaces;

namespace PyramidsTravel.Application.Services
{
    public class DestinationService : IDestinationService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly ILogger<DestinationService> _logger;

        public DestinationService(
            IUnitOfWork unitOfWork,
            IMapper mapper,
            ILogger<DestinationService> logger)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _logger = logger;
        }

        public async Task<IEnumerable<DestinationDto>> GetActiveDestinationsAsync()
        {
            var destinations = await _unitOfWork.Destinations.FindAsync(d => d.IsActive);
            return _mapper.Map<IEnumerable<DestinationDto>>(destinations.OrderBy(d => d.DisplayOrder));
        }

        public async Task<DestinationDto?> GetDestinationByIdAsync(int id)
        {
            var destination = await _unitOfWork.Destinations.GetByIdAsync(id);
            return destination == null ? null : _mapper.Map<DestinationDto>(destination);
        }

        public async Task<IEnumerable<DestinationDto>> GetAllDestinationsAsync()
        {
            var destinations = await _unitOfWork.Destinations.GetAllAsync();
            return _mapper.Map<IEnumerable<DestinationDto>>(destinations.OrderBy(d => d.DisplayOrder));
        }

        public async Task<DestinationDto> CreateDestinationAsync(CreateUpdateDestinationDto dto)
        {
            var destination = _mapper.Map<Destination>(dto);
            destination.CreatedAt = DateTime.UtcNow;

            await _unitOfWork.Destinations.AddAsync(destination);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogInformation("Destination created: {DestinationId} - {NameEn}", 
                destination.Id, destination.NameEn);

            return _mapper.Map<DestinationDto>(destination);
        }

        public async Task<DestinationDto?> UpdateDestinationAsync(int id, CreateUpdateDestinationDto dto)
        {
            var destination = await _unitOfWork.Destinations.GetByIdAsync(id);
            if (destination == null)
                return null;

            _mapper.Map(dto, destination);
            destination.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Destinations.UpdateAsync(destination);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogInformation("Destination updated: {DestinationId} - {NameEn}", 
                id, destination.NameEn);

            return _mapper.Map<DestinationDto>(destination);
        }

        public async Task<bool> DeleteDestinationAsync(int id)
        {
            var destination = await _unitOfWork.Destinations.GetByIdAsync(id);
            if (destination == null)
                return false;

            // Check if destination is used in any packages
            var packages = await _unitOfWork.Packages.GetAllAsync();
            var packagesList = packages.ToList();
            var isUsed = packagesList.Any(p => 
                p.PackageDestinations.Any(pd => pd.DestinationId == id));

            if (isUsed)
            {
                _logger.LogWarning("Cannot delete destination {DestinationId} - it is used in packages", id);
                return false;
            }

            await _unitOfWork.Destinations.DeleteAsync(destination);
            await _unitOfWork.SaveChangesAsync();

            _logger.LogWarning("Destination deleted: {DestinationId} - {NameEn}", 
                id, destination.NameEn);

            return true;
        }

        public async Task<bool> ToggleDestinationActiveAsync(int id)
        {
            var destination = await _unitOfWork.Destinations.GetByIdAsync(id);
            if (destination == null)
                return false;

            destination.IsActive = !destination.IsActive;
            destination.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Destinations.UpdateAsync(destination);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
