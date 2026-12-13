using Jcf.QuinzePontos.Domain.Entities;
using Jcf.QuinzePontos.Domain.Filters;
using Jcf.QuinzePontos.Domain.Interfaces.Repositories;
using Jcf.QuinzePontos.infrastructure.Data.Queries.LotofacilConcurso;
using Jcf.QuinzePontos.Infrastructure.Data.Contexts;
using Microsoft.Extensions.Logging;

namespace Jcf.QuinzePontos.Infrastructure.Data.Repositories
{
    public class LotofacilConcursoRepository : LotoFacilRepositoryBase<LotofacilConcurso>, ILotofacilConcursoRepository
    {
        public LotofacilConcursoRepository(ILogger<LotofacilConcurso> logger, AppDbContext context, AppDapperContext dapperContext) 
                : base(logger, context, dapperContext)
        {

        }

        public async Task<LotofacilConcurso?> GetLastAsync()
        {           
            return await ExecuteQueryAsync(SqlGet._LAST_, async multi =>
            {
                var concurso = await multi.ReadFirstOrDefaultAsync<LotofacilConcurso>();
                if (concurso == null)
                    return null;

                var dezenas = await multi.ReadFirstOrDefaultAsync<LotofacilDezenas>();
                var rateios = (await multi.ReadAsync<LotofacilRateio>()).ToList();
                var ganhadores = (await multi.ReadAsync<LotofacilGanhadorUF>()).ToList();

                concurso.SetRelations(dezenas, rateios, ganhadores);

                return concurso;
            });            
        }

        public async Task<LotofacilConcurso?> GetByNumeroAsync(int numero)
        {
            return await ExecuteQueryAsync(SqlGet._BY_NUMERO_, async multi =>
            {
                var concurso = await multi.ReadFirstOrDefaultAsync<LotofacilConcurso>();
                if (concurso == null)
                    return null;

                var dezenas = await multi.ReadFirstOrDefaultAsync<LotofacilDezenas>();
                var rateios = (await multi.ReadAsync<LotofacilRateio>()).ToList();
                var ganhadores = (await multi.ReadAsync<LotofacilGanhadorUF>()).ToList();

                concurso.SetRelations(dezenas, rateios, ganhadores);

                return concurso;
            }, new { Numero = numero });
        }

        public async Task<IReadOnlyList<LotofacilConcurso>> GetIntervaloAsync(
            int? numeroInicial, int? numeroFinal, DateTime? dataInicial, DateTime? dataLimite)
        {
            var parametros = new
            {
                NumeroInicial = numeroInicial,
                NumeroFinal = numeroFinal,
                DataInicial = dataInicial,
                DataLimite = dataLimite
            };

            return await ExecuteQueryAsync<IReadOnlyList<LotofacilConcurso>>(SqlGet._INTERVALO_, async multi =>
            {
                var concursos = (await multi.ReadAsync<LotofacilConcurso>()).ToList();
                var dezenas = (await multi.ReadAsync<LotofacilDezenas>()).ToLookup(x => x.LotofacilConcursoId);
                var rateios = (await multi.ReadAsync<LotofacilRateio>()).ToLookup(x => x.LotofacilConcursoId);

                foreach (var concurso in concursos)
                    concurso.SetRelations(dezenas[concurso.Id].FirstOrDefault(), rateios[concurso.Id].ToList(), []);

                return concursos;
            }, parametros);
        }

        public async Task<(IReadOnlyList<LotofacilConcurso> Itens, int Total)> GetListAsync(
            LotofacilConcursoFiltro filtro, int limit = 10, int start = 0)
        {
            var parametros = new
            {
                filtro.Numero,
                filtro.DataInicial,
                filtro.DataLimite,
                Limit = limit,
                Start = start
            };

            return await ExecuteQueryAsync<(IReadOnlyList<LotofacilConcurso>, int)>(SqlGet._LIST_, async multi =>
            {
                var total = await multi.ReadSingleAsync<int>();
                var concursos = (await multi.ReadAsync<LotofacilConcurso>()).ToList();
                var dezenas = (await multi.ReadAsync<LotofacilDezenas>()).ToLookup(x => x.LotofacilConcursoId);
                var rateios = (await multi.ReadAsync<LotofacilRateio>()).ToLookup(x => x.LotofacilConcursoId);

                foreach (var concurso in concursos)
                    concurso.SetRelations(dezenas[concurso.Id].FirstOrDefault(), rateios[concurso.Id].ToList(), []);

                return (concursos, total);
            }, parametros);
        }
    }
}
