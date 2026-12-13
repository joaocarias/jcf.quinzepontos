namespace Jcf.QuinzePontos.Application.Auth.Models.DTOs
{
    public record UserListItemDTO(
        Guid Id,
        string FullName,
        string Email,
        string? PhoneNumber,
        IReadOnlyList<string> Roles,
        bool IsActive,
        DateTime CreatedAt);
}
