using System.ComponentModel.DataAnnotations;

namespace Jcf.QuinzePontos.Application.Auth.Models.DTOs
{
    public class RegisterUserDTO
    {
        [Required(ErrorMessage = "Informe o nome completo.")]
        [MaxLength(200, ErrorMessage = "O nome pode ter no máximo 200 caracteres.")]
        public string FullName { get; set; } = string.Empty;
        [Required(ErrorMessage = "Informe o e-mail.")]
        [EmailAddress(ErrorMessage = "E-mail inválido.")]
        [MaxLength(256, ErrorMessage = "O e-mail pode ter no máximo 256 caracteres.")]
        public string Email { get; set; } = string.Empty;
        [MaxLength(20, ErrorMessage = "O telefone pode ter no máximo 20 caracteres.")]
        public string? PhoneNumber { get; set; }
        public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }
}
