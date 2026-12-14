using System.Security.Claims;
using Jcf.QuinzePontos.Application.Simulacao.Interfaces.Services;
using Jcf.QuinzePontos.Application.Simulacao.Models.DTOs;
using Jcf.QuinzePontos.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Jcf.QuinzePontos.Api.Controllers
{
    [ApiController]
    [Route("api/lotofacil/simulacoes")]
    [Authorize(Roles = Roles.Admin + "," + Roles.Basic)]
    public class SimulacoesController : ControllerBase
    {
        private readonly ISimulacaoService _service;

        public SimulacoesController(ISimulacaoService service)
        {
            _service = service;
        }

        /// <summary>Simulações salvas do usuário logado.</summary>
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var usuarioId))
                return Unauthorized();

            return Ok(await _service.ListarAsync(usuarioId));
        }

        [HttpPost("backtest")]
        public Task<IActionResult> Backtest([FromBody] BacktestRequestDTO pedido) =>
            Simular(pedido, _service.BacktestAsync);

        [HttpPost("martingale")]
        public Task<IActionResult> Martingale([FromBody] BacktestRequestDTO pedido) =>
            Simular(pedido, _service.MartingaleAsync);

        private async Task<IActionResult> Simular<T>(BacktestRequestDTO pedido, Func<BacktestRequestDTO, Guid, Task<T?>> executar)
            where T : class
        {
            if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var usuarioId))
                return Unauthorized();

            if (pedido.Dezenas == null || !Domain.Simulacao.Backtest.ApostaValida(pedido.Dezenas))
                return Erro("Marque de 15 a 20 dezenas diferentes, de 1 a 25.");

            if (pedido.ConcursoInicial > pedido.ConcursoFinal)
                return Erro("O concurso inicial deve ser menor ou igual ao final.");

            if (pedido.DataInicial > pedido.DataFinal)
                return Erro("A data inicial deve ser anterior ou igual à data final.");

            try
            {
                var resposta = await executar(pedido, usuarioId);
                return resposta == null ? Erro("Nenhum concurso coletado nesse período.") : Ok(resposta);
            }
            catch (Domain.Simulacao.LimiteDePerdasException erro)
            {
                return Erro(erro.Message);
            }
        }

        private BadRequestObjectResult Erro(string mensagem) => BadRequest(new { errors = new[] { mensagem } });
    }
}
