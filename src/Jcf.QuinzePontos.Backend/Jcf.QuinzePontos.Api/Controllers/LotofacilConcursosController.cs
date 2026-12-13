using Jcf.QuinzePontos.Application.LotofacilConcurso.Interfaces.Services;
using Jcf.QuinzePontos.Domain.Constants;
using Jcf.QuinzePontos.Domain.Filters;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Jcf.QuinzePontos.Api.Controllers
{
    [ApiController]
    [Route("api/lotofacil/concursos")]
    [Authorize(Roles = Roles.Admin + "," + Roles.Basic)]
    public class LotofacilConcursosController : ControllerBase
    {
        private readonly ILotofacilConcursoService _service;

        public LotofacilConcursosController(ILotofacilConcursoService service)
        {
            _service = service;
        }

        [HttpGet("{numero:int}")]
        public async Task<IActionResult> GetByNumero(int numero)
        {
            var concurso = await _service.GetDetalheAsync(numero);
            return concurso == null ? NotFound() : Ok(concurso);
        }

        [HttpGet]
        public async Task<IActionResult> Get(
            [FromQuery] int pagina = 1,
            [FromQuery] int tamanho = 50,
            [FromQuery] int? numero = null,
            [FromQuery] DateOnly? de = null,
            [FromQuery] DateOnly? ate = null)
        {
            if (de > ate)
                return BadRequest(new { errors = new[] { "A data inicial deve ser anterior ou igual à data final." } });

            var filtro = LotofacilConcursoFiltro.Criar(numero, de, ate);

            return Ok(await _service.GetPaginaAsync(filtro, pagina, tamanho));
        }
    }
}
