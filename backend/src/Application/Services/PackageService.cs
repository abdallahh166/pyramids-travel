using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Application.Interfaces;
using PyramidsTravel.Domain.Entities;
using PyramidsTravel.Domain.Interfaces;

namespace PyramidsTravel.Application.Services
{
    public class PackageService : IPackageService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public PackageService(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<PackageDetailDto?> GetPackageByIdAsync(int id)
        {
            var package = await _unitOfWork.Packages.GetByIdAsync(id);
            return package == null ? null : _mapper.Map<PackageDetailDto>(package);
        }

        public async Task<PackageDetailDto?> GetPackageBySlugAsync(string slug, string language = "en")
        {
            var package = await _unitOfWork.Packages.GetBySlugAsync(slug, language);
            return package == null ? null : _mapper.Map<PackageDetailDto>(package);
        }

        public async Task<PagedResult<PackageListDto>> GetPackagesAsync(PackageSearchParams searchParams)
        {
            var activeOnly = searchParams.IncludeInactive != true;
            var (items, totalCount) = await _unitOfWork.Packages.GetPagedPackagesAsync(
                searchParams.Page,
                searchParams.PageSize,
                searchParams.SearchTerm,
                searchParams.MinPrice,
                searchParams.MaxPrice,
                searchParams.MinDays,
                searchParams.MaxDays,
                searchParams.PackageType,
                searchParams.IsFeatured,
                activeOnly
            );

            var dtos = _mapper.Map<List<PackageListDto>>(items);

            return new PagedResult<PackageListDto>
            {
                Items = dtos,
                Page = searchParams.Page,
                PageSize = searchParams.PageSize,
                TotalCount = totalCount
            };
        }

        public async Task<IEnumerable<PackageListDto>> GetFeaturedPackagesAsync(int count = 6)
        {
            var packages = await _unitOfWork.Packages.GetFeaturedPackagesAsync(count);
            return _mapper.Map<IEnumerable<PackageListDto>>(packages);
        }

        public async Task<PackageDetailDto> CreatePackageAsync(CreateUpdatePackageDto dto)
        {
            var package = _mapper.Map<Package>(dto);
            package.CreatedAt = DateTime.UtcNow;

            // Handle destinations - EF Core will set PackageId automatically
            if (dto.DestinationIds != null && dto.DestinationIds.Any())
            {
                foreach (var destinationId in dto.DestinationIds)
                {
                    var destination = await _unitOfWork.Destinations.GetByIdAsync(destinationId);
                    if (destination != null)
                    {
                        package.PackageDestinations.Add(new PackageDestination
                        {
                            DestinationId = destinationId
                        });
                    }
                }
            }

            // Handle images - EF Core will set PackageId automatically
            if (dto.Images != null && dto.Images.Any())
            {
                foreach (var imageDto in dto.Images)
                {
                    package.Images.Add(new PackageImage
                    {
                        ImageUrl = imageDto.ImageUrl,
                        AltTextAr = imageDto.AltTextAr,
                        AltTextEn = imageDto.AltTextEn,
                        DisplayOrder = imageDto.DisplayOrder
                    });
                }
            }

            await _unitOfWork.Packages.AddAsync(package);
            await _unitOfWork.SaveChangesAsync();

            // Reload package with all related data
            var createdPackage = await _unitOfWork.Packages.GetByIdAsync(package.Id);
            return _mapper.Map<PackageDetailDto>(createdPackage!);
        }

        public async Task<PackageDetailDto?> UpdatePackageAsync(int id, CreateUpdatePackageDto dto)
        {
            var package = await _unitOfWork.Packages.GetByIdAsync(id);
            if (package == null)
                return null;

            _mapper.Map(dto, package);
            package.UpdatedAt = DateTime.UtcNow;

            // Handle destinations
            if (dto.DestinationIds != null)
            {
                package.PackageDestinations.Clear();
                foreach (var destinationId in dto.DestinationIds)
                {
                    var destination = await _unitOfWork.Destinations.GetByIdAsync(destinationId);
                    if (destination != null)
                    {
                        package.PackageDestinations.Add(new PackageDestination
                        {
                            DestinationId = destinationId
                        });
                    }
                }
            }

            // Handle images - replace with DTO list (same as create)
            package.Images.Clear();
            if (dto.Images != null && dto.Images.Any())
            {
                foreach (var imageDto in dto.Images)
                {
                    package.Images.Add(new PackageImage
                    {
                        ImageUrl = imageDto.ImageUrl,
                        AltTextAr = imageDto.AltTextAr,
                        AltTextEn = imageDto.AltTextEn,
                        DisplayOrder = imageDto.DisplayOrder
                    });
                }
            }

            await _unitOfWork.Packages.UpdateAsync(package);
            await _unitOfWork.SaveChangesAsync();

            // Reload package with all related data
            var updatedPackage = await _unitOfWork.Packages.GetByIdAsync(id);
            return _mapper.Map<PackageDetailDto>(updatedPackage!);
        }

        public async Task<bool> DeletePackageAsync(int id)
        {
            var package = await _unitOfWork.Packages.GetByIdWithDeletedAsync(id);
            if (package == null)
                return false;

            // Soft delete (FR-001.3)
            package.IsDeleted = true;
            package.IsActive = false;
            package.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Packages.UpdateAsync(package);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> TogglePackageActiveAsync(int id)
        {
            var package = await _unitOfWork.Packages.GetByIdAsync(id);
            if (package == null)
                return false;

            package.IsActive = !package.IsActive;
            package.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Packages.UpdateAsync(package);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> TogglePackageFeaturedAsync(int id)
        {
            var package = await _unitOfWork.Packages.GetByIdAsync(id);
            if (package == null)
                return false;

            package.IsFeatured = !package.IsFeatured;
            package.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.Packages.UpdateAsync(package);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task IncrementViewCountAsync(int id)
        {
            await _unitOfWork.Packages.IncrementViewCountAsync(id);
        }
    }
}
