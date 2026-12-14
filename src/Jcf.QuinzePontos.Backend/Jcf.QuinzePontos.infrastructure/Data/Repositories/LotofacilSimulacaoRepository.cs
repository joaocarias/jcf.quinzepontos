using Jcf.QuinzePontos.Domain.Entities;
using Jcf.QuinzePontos.Domain.Interfaces.Repositories;
using Jcf.QuinzePontos.Infrastructure.Data.Contexts;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Jcf.QuinzePontos.Infrastructure.Data.Repositories
{
    public class LotofacilSimulacaoRepository : LotoFacilRepositoryBase<LotofacilSimulacao>, ILotofacilSimulacaoRepository
    {
        public LotofacilSimulacaoRepository(ILogger<LotofacilSimulacao> logger, AppDbContext context, AppDapperContext dapperContext)
                : base(logger, context, dapperContext)
        {

        }

        public Task<List<LotofacilSimulacao>> GetByUsuarioAsync(Guid usuarioId) =>
            _dbSet.AsNoTracking()
                .Where(s => s.UsuarioId == usuarioId)
                .OrderByDescending(s => s.Id)
                .ToListAsync();
    }
}
