using AutoMapper;
using PyramidsTravel.Application.DTOs;
using PyramidsTravel.Domain.Entities;
using System.Text.Json;
using System.Linq;

namespace PyramidsTravel.Application.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // Package mappings
            CreateMap<Package, PackageListDto>()
                .ForMember(dest => dest.DiscountPercentage, 
                    opt => opt.MapFrom(src => src.GetDiscountPercentage()))
                .ForMember(dest => dest.DestinationNames,
                    opt => opt.MapFrom(src => src.PackageDestinations
                        .Select(pd => pd.Destination.NameEn).ToList()));

            CreateMap<Package, PackageDetailDto>()
                .ForMember(dest => dest.DiscountPercentage,
                    opt => opt.MapFrom(src => src.GetDiscountPercentage()))
                .ForMember(dest => dest.IncludesAr,
                    opt => opt.MapFrom(src => DeserializeList(src.IncludesAr)))
                .ForMember(dest => dest.IncludesEn,
                    opt => opt.MapFrom(src => DeserializeList(src.IncludesEn)))
                .ForMember(dest => dest.ExcludesAr,
                    opt => opt.MapFrom(src => DeserializeList(src.ExcludesAr)))
                .ForMember(dest => dest.ExcludesEn,
                    opt => opt.MapFrom(src => DeserializeList(src.ExcludesEn)))
                .ForMember(dest => dest.ItineraryAr,
                    opt => opt.MapFrom(src => DeserializeItinerary(src.ItineraryAr)))
                .ForMember(dest => dest.ItineraryEn,
                    opt => opt.MapFrom(src => DeserializeItinerary(src.ItineraryEn)))
                .ForMember(dest => dest.Destinations,
                    opt => opt.MapFrom(src => src.PackageDestinations
                        .Select(pd => pd.Destination).ToList()));

            CreateMap<CreateUpdatePackageDto, Package>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.UpdatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.Images, opt => opt.Ignore())
                .ForMember(dest => dest.PackageDestinations, opt => opt.Ignore())
                .ForMember(dest => dest.IncludesAr,
                    opt => opt.MapFrom(src => SerializeList(src.IncludesAr)))
                .ForMember(dest => dest.IncludesEn,
                    opt => opt.MapFrom(src => SerializeList(src.IncludesEn)))
                .ForMember(dest => dest.ExcludesAr,
                    opt => opt.MapFrom(src => SerializeList(src.ExcludesAr)))
                .ForMember(dest => dest.ExcludesEn,
                    opt => opt.MapFrom(src => SerializeList(src.ExcludesEn)))
                .ForMember(dest => dest.ItineraryAr,
                    opt => opt.MapFrom(src => SerializeItinerary(src.ItineraryAr)))
                .ForMember(dest => dest.ItineraryEn,
                    opt => opt.MapFrom(src => SerializeItinerary(src.ItineraryEn)))
                .ForMember(dest => dest.SlugEn,
                    opt => opt.MapFrom(src => GenerateSlug(src.TitleEn)))
                .ForMember(dest => dest.SlugAr,
                    opt => opt.MapFrom(src => GenerateSlug(src.TitleAr)));

            // Other mappings
            CreateMap<PackageImage, PackageImageDto>().ReverseMap();
            CreateMap<Destination, DestinationDto>().ReverseMap();

            // Destination mappings
            CreateMap<CreateUpdateDestinationDto, Destination>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.UpdatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.PackageDestinations, opt => opt.Ignore());

            // Inquiry mappings
            CreateMap<CreateInquiryDto, Inquiry>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.UpdatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.Status, opt => opt.Ignore())
                .ForMember(dest => dest.Priority, opt => opt.Ignore())
                .ForMember(dest => dest.Package, opt => opt.Ignore())
                .ForMember(dest => dest.AssignedTo, opt => opt.Ignore());

            CreateMap<Inquiry, InquiryDto>()
                .ForMember(dest => dest.PackageTitleEn,
                    opt => opt.MapFrom(src => src.Package != null ? src.Package.TitleEn : null))
                .ForMember(dest => dest.PackageTitleAr,
                    opt => opt.MapFrom(src => src.Package != null ? src.Package.TitleAr : null))
                .ForMember(dest => dest.AssignedToName,
                    opt => opt.MapFrom(src => src.AssignedTo != null ? src.AssignedTo.FullName : null));

            CreateMap<Inquiry, InquiryListDto>()
                .ForMember(dest => dest.PackageTitleEn,
                    opt => opt.MapFrom(src => src.Package != null ? src.Package.TitleEn : null))
                .ForMember(dest => dest.AssignedToName,
                    opt => opt.MapFrom(src => src.AssignedTo != null ? src.AssignedTo.FullName : null));
        }

        private static List<string> DeserializeList(string? json)
        {
            if (string.IsNullOrEmpty(json))
                return new List<string>();

            try
            {
                return JsonSerializer.Deserialize<List<string>>(json) ?? new List<string>();
            }
            catch
            {
                return new List<string>();
            }
        }

        private static List<ItineraryDayDto> DeserializeItinerary(string? json)
        {
            if (string.IsNullOrEmpty(json))
                return new List<ItineraryDayDto>();

            try
            {
                return JsonSerializer.Deserialize<List<ItineraryDayDto>>(json) ?? new List<ItineraryDayDto>();
            }
            catch
            {
                return new List<ItineraryDayDto>();
            }
        }

        private static string GenerateSlug(string title)
        {
            if (string.IsNullOrEmpty(title))
                return string.Empty;

            return title.ToLower()
                .Replace(" ", "-")
                .Replace("--", "-")
                .Trim('-');
        }

        private static string? SerializeList(List<string>? list)
        {
            if (list == null || !list.Any())
                return null;
            return JsonSerializer.Serialize(list);
        }

        private static string? SerializeItinerary(List<ItineraryDayDto>? itinerary)
        {
            if (itinerary == null || !itinerary.Any())
                return null;
            return JsonSerializer.Serialize(itinerary);
        }
    }
}
