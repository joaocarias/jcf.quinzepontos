using Jcf.QuinzePontos.Domain.Entities;
using System.Reflection.Metadata;

namespace Jcf.QuinzePontos.Domain.Interfaces.Repositories
{
    public interface ILotofacilConcursoRepository : ILotoFacilRepositoryBase<LotofacilConcurso>
    {        
        Task<LotofacilConcurso?> GetLastAsync();
        Task<LotofacilConcurso?> GetByNumeroAsync(int numero);
        /// <summary>Concursos com dezenas e rateios. Critérios nulos não filtram.</summary>
        Task<IReadOnlyList<LotofacilConcurso>> GetIntervaloAsync(int? numeroInicial, int? numeroFinal, DateTime? dataInicial, DateTime? dataLimite);
        Task<(IReadOnlyList<LotofacilConcurso> Itens, int Total)> GetListAsync(
            Filters.LotofacilConcursoFiltro filtro, int limit = 10, int start = 0);
    }
}
