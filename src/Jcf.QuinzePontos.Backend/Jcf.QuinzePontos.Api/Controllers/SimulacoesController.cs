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

        [HttpPost("backtest")]
        public async Task<IActionResult> Backtest([FromBody] BacktestRequestDTO pedido)
        {
            if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var usuarioId))
                return Unauthorized();

            if (pedido.Dezenas == null || !Domain.Simulacao.Backtest.ApostaValida(pedido.Dezenas))
                return Erro("Marque de 15 a 20 dezenas diferentes, de 1 a 25.");

            if (pedido.ConcursoInicial > pedido.ConcursoFinal)
                return Erro("O concurso inicial deve ser menor ou igual ao final.");

            if (pedido.DataInicial > pedido.DataFinal)
                return Erro("A data inicial deve ser anterior ou igual à data final.");

            var resposta = await _service.BacktestAsync(pedido, usuarioId);

            return resposta == null ? Erro("Nenhum concurso coletado nesse período.") : Ok(resposta);
        }

        private BadRequestObjectResult Erro(string mensagem) => BadRequest(new { errors = new[] { mensagem } });
    }
}
