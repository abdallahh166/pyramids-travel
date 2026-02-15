using FluentValidation;
using PyramidsTravel.Application.DTOs;

namespace PyramidsTravel.Application.Validators
{
    public class CreateInquiryDtoValidator : AbstractValidator<CreateInquiryDto>
    {
        public CreateInquiryDtoValidator()
        {
            RuleFor(x => x.FullName)
                .NotEmpty().WithMessage("Full name is required")
                .MaximumLength(100).WithMessage("Full name cannot exceed 100 characters");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required")
                .EmailAddress().WithMessage("Invalid email format")
                .MaximumLength(100).WithMessage("Email cannot exceed 100 characters");

            RuleFor(x => x.Phone)
                .NotEmpty().WithMessage("Phone number is required")
                .MaximumLength(20).WithMessage("Phone number cannot exceed 20 characters");

            RuleFor(x => x.Message)
                .NotEmpty().WithMessage("Message is required")
                .MinimumLength(10).WithMessage("Message must be at least 10 characters")
                .MaximumLength(2000).WithMessage("Message cannot exceed 2000 characters");

            RuleFor(x => x.Subject)
                .MaximumLength(200).When(x => !string.IsNullOrEmpty(x.Subject))
                .WithMessage("Subject cannot exceed 200 characters");

            RuleFor(x => x.Country)
                .MaximumLength(100).When(x => !string.IsNullOrEmpty(x.Country))
                .WithMessage("Country cannot exceed 100 characters");

            RuleFor(x => x.NumberOfPersons)
                .GreaterThan(0).When(x => x.NumberOfPersons.HasValue)
                .WithMessage("Number of persons must be greater than 0");

            // Travel date is optional; past dates allowed (e.g. for reports or flexibility)
        }
    }
}
