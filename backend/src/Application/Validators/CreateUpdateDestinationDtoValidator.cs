using FluentValidation;
using PyramidsTravel.Application.DTOs;

namespace PyramidsTravel.Application.Validators
{
    public class CreateUpdateDestinationDtoValidator : AbstractValidator<CreateUpdateDestinationDto>
    {
        public CreateUpdateDestinationDtoValidator()
        {
            RuleFor(x => x.NameAr)
                .NotEmpty().WithMessage("Arabic name is required")
                .MaximumLength(200).WithMessage("Arabic name cannot exceed 200 characters");

            RuleFor(x => x.NameEn)
                .NotEmpty().WithMessage("English name is required")
                .MaximumLength(200).WithMessage("English name cannot exceed 200 characters");

            RuleFor(x => x.Country)
                .NotEmpty().WithMessage("Country is required")
                .MaximumLength(100).WithMessage("Country cannot exceed 100 characters");

            RuleFor(x => x.City)
                .MaximumLength(100).When(x => !string.IsNullOrEmpty(x.City))
                .WithMessage("City cannot exceed 100 characters");

            RuleFor(x => x.DescriptionAr)
                .MaximumLength(2000).When(x => !string.IsNullOrEmpty(x.DescriptionAr))
                .WithMessage("Arabic description cannot exceed 2000 characters");

            RuleFor(x => x.DescriptionEn)
                .MaximumLength(2000).When(x => !string.IsNullOrEmpty(x.DescriptionEn))
                .WithMessage("English description cannot exceed 2000 characters");

            RuleFor(x => x.ImageUrl)
                .MaximumLength(500).When(x => !string.IsNullOrEmpty(x.ImageUrl))
                .WithMessage("Image URL cannot exceed 500 characters");

            RuleFor(x => x.DisplayOrder)
                .GreaterThanOrEqualTo(0).WithMessage("Display order cannot be negative");
        }
    }
}
