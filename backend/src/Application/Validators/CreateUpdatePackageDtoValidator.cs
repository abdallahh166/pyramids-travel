using FluentValidation;
using PyramidsTravel.Application.DTOs;

namespace PyramidsTravel.Application.Validators
{
    public class CreateUpdatePackageDtoValidator : AbstractValidator<CreateUpdatePackageDto>
    {
        public CreateUpdatePackageDtoValidator()
        {
            RuleFor(x => x.TitleAr)
                .NotEmpty().WithMessage("Arabic title is required")
                .MaximumLength(200).WithMessage("Arabic title cannot exceed 200 characters");

            RuleFor(x => x.TitleEn)
                .NotEmpty().WithMessage("English title is required")
                .MaximumLength(200).WithMessage("English title cannot exceed 200 characters");

            RuleFor(x => x.DescriptionAr)
                .NotEmpty().WithMessage("Arabic description is required")
                .MaximumLength(5000).WithMessage("Arabic description cannot exceed 5000 characters");

            RuleFor(x => x.DescriptionEn)
                .NotEmpty().WithMessage("English description is required")
                .MaximumLength(5000).WithMessage("English description cannot exceed 5000 characters");

            RuleFor(x => x.Price)
                .GreaterThan(0).WithMessage("Price must be greater than 0");

            RuleFor(x => x.OriginalPrice)
                .GreaterThan(0).When(x => x.OriginalPrice.HasValue)
                .WithMessage("Original price must be greater than 0")
                .GreaterThan(x => x.Price).When(x => x.OriginalPrice.HasValue)
                .WithMessage("Original price must be greater than current price");

            RuleFor(x => x.DurationDays)
                .GreaterThan(0).WithMessage("Duration in days must be greater than 0");

            RuleFor(x => x.DurationNights)
                .GreaterThanOrEqualTo(0).WithMessage("Duration in nights cannot be negative");

            RuleFor(x => x.MinPersons)
                .GreaterThan(0).WithMessage("Minimum persons must be greater than 0");

            RuleFor(x => x.MaxPersons)
                .GreaterThanOrEqualTo(x => x.MinPersons).When(x => x.MaxPersons.HasValue)
                .WithMessage("Maximum persons must be greater than or equal to minimum persons");

            RuleFor(x => x.Currency)
                .NotEmpty().WithMessage("Currency is required")
                .Length(3).WithMessage("Currency must be 3 characters (e.g., USD, EUR)");
        }
    }
}
