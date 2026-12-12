import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, Info, PanelLeft, Plus, Save, Trash2 } from 'lucide-react';
import { Button, Toast } from '@/components/ui';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { BarraLateralEstoque } from '@/modules/estoque/components/BarraLateralEstoque/BarraLateralEstoque';
import {
  atualizarHorariosFuncionamento,
  buscarRestaurantePorId,
} from '@/modules/restaurante/services/RestauranteService';
import '@/modules/estoque/pages/PaginaEstoque/PaginaEstoque.css';
import './PaginaHorariosFuncionamento.css';

import { resolverUrlRecurso } from '@/utils/urlUtils';

const DIAS_DA_SEMANA = [
  { codigo: 'MONDAY', nome: 'Segunda-feira' },
  { codigo: 'TUESDAY', nome: 'Terça-feira' },
  { codigo: 'WEDNESDAY', nome: 'Quarta-feira' },
  { codigo: 'THURSDAY', nome: 'Quinta-feira' },
  { codigo: 'FRIDAY', nome: 'Sexta-feira' },
  { codigo: 'SATURDAY', nome: 'Sábado' },
  { codigo: 'SUNDAY', nome: 'Domingo' },
];

function criarMapaDiasVazio() {
  return DIAS_DA_SEMANA.reduce((acumulador, dia) => {
    acumulador[dia.codigo] = [];
    return acumulador;
  }, {});
}

function formatarHoraCurta(valor) {
  if (!valor) return '';
  return String(valor).slice(0, 5);
}

function converterHoraParaMinutos(hora) {
  if (!hora || !/^\d{2}:\d{2}$/.test(hora)) return null;
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos;
}

function gerarIdLocal() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function agruparHorariosPorDia(listaHorarios = []) {
  const mapa = criarMapaDiasVazio();

  for (const item of listaHorarios) {
    if (!mapa[item.diaSemana]) continue;
    mapa[item.diaSemana].push({
      id: gerarIdLocal(),
      horaAbertura: formatarHoraCurta(item.horaAbertura),
      horaFechamento: formatarHoraCurta(item.horaFechamento),
    });
  }

  for (const dia of DIAS_DA_SEMANA) {
    mapa[dia.codigo].sort((a, b) =>
      a.horaAbertura.localeCompare(b.horaAbertura)
    );
  }

  return mapa;
}

function validarHorariosPorDia(horariosPorDia) {
  const erros = [];
  const horariosValidosParaEnvio = [];

  for (const dia of DIAS_DA_SEMANA) {
    const turnosDoDia = horariosPorDia[dia.codigo] || [];
    const turnosComMinutos = [];

    turnosDoDia.forEach((turno, indice) => {
      const inicio = formatarHoraCurta(turno.horaAbertura);
      const fim = formatarHoraCurta(turno.horaFechamento);
      const rotuloTurno = `${dia.nome} (horário ${indice + 1})`;

      if (!inicio || !fim) {
        erros.push(
          `${rotuloTurno}: informe tanto o horário de início quanto o de fim.`
        );
        return;
      }

      const inicioMin = converterHoraParaMinutos(inicio);
      const fimMin = converterHoraParaMinutos(fim);

      if (inicioMin === null || fimMin === null) {
        erros.push(`${rotuloTurno}: informe horários em formato válido.`);
        return;
      }

      if (inicioMin === fimMin) {
        erros.push(
          `${dia.nome} (${inicio} - ${fim}): o horário de início e fim não podem ser iguais.`
        );
        return;
      }

      if (inicioMin > fimMin) {
        erros.push(
          `${dia.nome} (${inicio} - ${fim}): os horários não podem atravessar a madrugada. Divida o funcionamento entre os dias (ex.: até 23:59 em um dia e a partir de 00:00 no dia seguinte).`
        );
        return;
      }

      turnosComMinutos.push({ inicio, fim, inicioMin, fimMin });
    });

    turnosComMinutos.sort(
      (a, b) => a.inicioMin - b.inicioMin || a.fimMin - b.fimMin
    );

    for (let i = 0; i < turnosComMinutos.length - 1; i++) {
      const atual = turnosComMinutos[i];
      const proximo = turnosComMinutos[i + 1];

      if (
        atual.inicioMin === proximo.inicioMin &&
        atual.fimMin === proximo.fimMin
      ) {
        erros.push(
          `${dia.nome}: há horários duplicados (${atual.inicio} às ${atual.fim}).`
        );
      } else if (atual.fimMin > proximo.inicioMin) {
        erros.push(
          `${dia.nome}: os horários ${atual.inicio}–${atual.fim} e ${proximo.inicio}–${proximo.fim} estão sobrepostos.`
        );
      }
    }

    for (const turno of turnosComMinutos) {
      horariosValidosParaEnvio.push({
        diaSemana: dia.codigo,
        horaAbertura: turno.inicio,
        horaFechamento: turno.fim,
      });
    }
  }

  if (horariosValidosParaEnvio.length === 0 && erros.length === 0) {
    erros.push(
      'Cadastre ao menos um horário de funcionamento em algum dia da semana.'
    );
  }

  return { erros, horariosValidosParaEnvio };
}

export function PaginaHorariosFuncionamento() {
  const { token } = useAuth();
  const { restauranteId } = useParams();

  const [sidebarRecolhida, setSidebarRecolhida] = useState(true);
  const [restaurante, setRestaurante] = useState(null);
  const [horariosPorDia, setHorariosPorDia] = useState(criarMapaDiasVazio);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState([]);
  const [mensagemToast, setMensagemToast] = useState('');

  const carregarDados = useCallback(async () => {
    if (!token || !restauranteId) return;

    try {
      setCarregando(true);
      setErros([]);
      const dadosRestaurante = await buscarRestaurantePorId(
        restauranteId,
        token
      );
      setRestaurante(dadosRestaurante);
      setHorariosPorDia(
        agruparHorariosPorDia(dadosRestaurante.horariosFuncionamento)
      );
    } catch (err) {
      setErros([
        err.message || 'Erro ao carregar os horários de funcionamento.',
      ]);
    } finally {
      setCarregando(false);
    }
  }, [restauranteId, token]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  function adicionarTurno(diaCodigo) {
    setHorariosPorDia((atual) => ({
      ...atual,
      [diaCodigo]: [
        ...(atual[diaCodigo] || []),
        { id: gerarIdLocal(), horaAbertura: '', horaFechamento: '' },
      ],
    }));
  }

  function atualizarCampoTurno(diaCodigo, turnoId, campo, valor) {
    setHorariosPorDia((atual) => ({
      ...atual,
      [diaCodigo]: atual[diaCodigo].map((turno) =>
        turno.id === turnoId ? { ...turno, [campo]: valor } : turno
      ),
    }));
  }

  function removerTurno(diaCodigo, turnoId) {
    setHorariosPorDia((atual) => ({
      ...atual,
      [diaCodigo]: atual[diaCodigo].filter((turno) => turno.id !== turnoId),
    }));
  }

  async function salvarHorarios(evento) {
    evento.preventDefault();

    const { erros: errosValidacao, horariosValidosParaEnvio } =
      validarHorariosPorDia(horariosPorDia);

    setErros(errosValidacao);

    if (errosValidacao.length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setSalvando(true);
      await atualizarHorariosFuncionamento(
        restauranteId,
        horariosValidosParaEnvio,
        token
      );
      setMensagemToast('Horários de funcionamento salvos com sucesso');
    } catch (err) {
      setErros([
        err.message || 'Erro ao salvar os horários de funcionamento.',
      ]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="pagina-estoque">
      <BarraLateralEstoque
        restauranteId={restaurante?.id || restauranteId}
        nomeRestaurante={restaurante?.nome}
        logoRestaurante={resolverUrlRecurso(restaurante?.logoUrl)}
        abaAtiva="horarios"
        recolhida={sidebarRecolhida}
        aoMudarRecolhida={setSidebarRecolhida}
      />

      <div className="pagina-estoque__area-principal">
        <header className="pagina-estoque__topbar">
          <button
            type="button"
            className="pagina-estoque__btn-sidebar"
            onClick={() => setSidebarRecolhida((v) => !v)}
            aria-label="Alternar menu lateral"
          >
            <PanelLeft size={18} />
          </button>

          <span className="pagina-estoque__topbar-titulo">
            Horários de Funcionamento
          </span>
        </header>

        <main className="pagina-estoque__conteudo">
          <form onSubmit={salvarHorarios} noValidate>
            <div className="pagina-estoque__cabecalho">
              <div>
                <h1 className="pagina-estoque__titulo">
                  Horários de Funcionamento
                </h1>
                <p className="pagina-estoque__subtitulo">
                  Configure os turnos de abertura e fechamento do restaurante
                  para cada dia da semana
                </p>
              </div>

              {restaurante && (
                <Button type="submit" variant="primario" disabled={salvando}>
                  <Save size={16} />
                  <span>{salvando ? 'Salvando...' : 'Salvar Horários'}</span>
                </Button>
              )}
            </div>

            <div className="horarios__aviso" role="note">
              <Info size={18} className="horarios__aviso-icone" />
              <p className="horarios__aviso-texto">
                <strong>Atenção:</strong> os horários não devem atravessar a
                madrugada. Caso o restaurante funcione após a meia-noite, divida
                o turno entre os dias (por exemplo: <strong>18:00 às 23:59</strong>{' '}
                na Sexta-feira e <strong>00:00 às 02:00</strong> no Sábado).
              </p>
            </div>

            {erros.length > 0 && (
              <div className="horarios__erro" role="alert">
                <ul className="horarios__lista-erros">
                  {erros.map((mensagem) => (
                    <li key={mensagem}>{mensagem}</li>
                  ))}
                </ul>
              </div>
            )}

            {carregando ? (
              <div className="pagina-estoque__carregando">
                Carregando horários de funcionamento...
              </div>
            ) : (
              restaurante && (
                <div className="horarios__lista-dias">
                  {DIAS_DA_SEMANA.map((dia) => {
                    const turnos = horariosPorDia[dia.codigo] || [];

                    return (
                      <section
                        key={dia.codigo}
                        className="horarios__cartao-dia"
                      >
                        <div className="horarios__dia-cabecalho">
                          <div className="horarios__dia-identificacao">
                            <Clock size={16} className="horarios__dia-icone" />
                            <h2 className="horarios__dia-nome">{dia.nome}</h2>
                            <span
                              className={`horarios__dia-status ${
                                turnos.length > 0
                                  ? 'horarios__dia-status--ativo'
                                  : 'horarios__dia-status--fechado'
                              }`}
                            >
                              {turnos.length === 0
                                ? 'Fechado'
                                : turnos.length === 1
                                ? '1 horário'
                                : `${turnos.length} horários`}
                            </span>
                          </div>

                          <button
                            type="button"
                            className="horarios__btn-adicionar"
                            onClick={() => adicionarTurno(dia.codigo)}
                          >
                            <Plus size={15} />
                            <span>Adicionar horário</span>
                          </button>
                        </div>

                        {turnos.length === 0 ? (
                          <p className="horarios__dia-vazio">
                            Nenhum horário cadastrado para este dia.
                          </p>
                        ) : (
                          <div className="horarios__turnos">
                            {turnos.map((turno, indice) => (
                              <div key={turno.id} className="horarios__turno">
                                <span className="horarios__turno-rotulo">
                                  Turno {indice + 1}
                                </span>

                                <div className="horarios__campo-hora">
                                  <label
                                    htmlFor={`inicio-${turno.id}`}
                                    className="horarios__label-hora"
                                  >
                                    Início
                                  </label>
                                  <input
                                    id={`inicio-${turno.id}`}
                                    type="time"
                                    className="horarios__input-hora"
                                    value={turno.horaAbertura}
                                    onChange={(e) =>
                                      atualizarCampoTurno(
                                        dia.codigo,
                                        turno.id,
                                        'horaAbertura',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>

                                <span className="horarios__separador">até</span>

                                <div className="horarios__campo-hora">
                                  <label
                                    htmlFor={`fim-${turno.id}`}
                                    className="horarios__label-hora"
                                  >
                                    Fim
                                  </label>
                                  <input
                                    id={`fim-${turno.id}`}
                                    type="time"
                                    className="horarios__input-hora"
                                    value={turno.horaFechamento}
                                    onChange={(e) =>
                                      atualizarCampoTurno(
                                        dia.codigo,
                                        turno.id,
                                        'horaFechamento',
                                        e.target.value
                                      )
                                    }
                                  />
                                </div>

                                <button
                                  type="button"
                                  className="horarios__btn-remover"
                                  onClick={() =>
                                    removerTurno(dia.codigo, turno.id)
                                  }
                                  title="Remover horário"
                                  aria-label={`Remover turno ${indice + 1} de ${dia.nome}`}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              )
            )}
          </form>
        </main>
      </div>

      <Toast
        visivel={Boolean(mensagemToast)}
        mensagem={mensagemToast}
        posicao="topo-centro"
        duracaoMs={1500}
        aoFechar={() => setMensagemToast('')}
      />
    </div>
  );
}
