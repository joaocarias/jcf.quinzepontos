using Jcf.QuinzePontos.Domain.Entities;

namespace Jcf.QuinzePontos.Domain.Interfaces.Repositories
{
    public interface ILotofacilSimulacaoRepository : ILotoFacilRepositoryBase<LotofacilSimulacao>
    {
        /// <summary>Simulações do usuário, da mais recente à mais antiga.</summary>
        Task<List<LotofacilSimulacao>> GetByUsuarioAsync(Guid usuarioId);
    }
}
