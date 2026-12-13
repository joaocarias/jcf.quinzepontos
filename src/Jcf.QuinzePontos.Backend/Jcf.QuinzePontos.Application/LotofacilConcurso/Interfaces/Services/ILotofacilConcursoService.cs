using Jcf.QuinzePontos.Application.LotofacilConcurso.Models.DTOs;

namespace Jcf.QuinzePontos.Application.LotofacilConcurso.Interfaces.Services
{
    public interface ILotofacilConcursoService
    {
        Task GetConcursoAsync(CancellationToken cancellationToken);
        Task<LotofacilConcursoDetalheDTO?> GetDetalheAsync(int numero);
        Task<LotofacilConcursoPaginaDTO> GetPaginaAsync(
            Domain.Filters.LotofacilConcursoFiltro filtro, int pagina, int tamanho);
    }
}
