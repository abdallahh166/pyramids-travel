namespace PyramidsTravel.Domain.Enums
{
    public enum InquiryStatus
    {
        New = 0,
        InProgress = 1,
        Responded = 2,
        Closed = 3
    }

    public enum InquiryPriority
    {
        Low = 0,
        Normal = 1,
        High = 2,
        Urgent = 3
    }

    public enum UserRole
    {
        Admin = 0,
        SuperAdmin = 1
    }
}
