import { useEffect, useState } from 'react';
import { Clock, Info, Plus, Save, Trash2 } from 'lucide-react';
import { Button, Toast } from '@/components/ui';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { usePainelRestaurante } from '@/modules/restaurante/components/LayoutPainelRestaurante/LayoutPainelRestaurante';
import { atualizarHorariosFuncionamento } from '@/modules/restaurante/services/RestauranteService';
import {
  agruparHorariosPorDia,
  DIAS_SEMANA_SEG_A_DOM,
  gerarIdHorario,
  validarEConverterHorariosPorDia,
} from '@/utils/horariosUtils';
import './PaginaHorariosFuncionamento.css';

export function PaginaHorariosFuncionamento() {
  const { token } = useAuth();
  const { restaurante, recarregarRestaurante } = usePainelRestaurante();

  const [horariosPorDia, setHorariosPorDia] = useState(() =>
    agruparHorariosPorDia(restaurante?.horariosFuncionamento)
  );
  const [salvando, setSalvando] = useState(false);
  const [erros, setErros] = useState([]);
  const [mensagemToast, setMensagemToast] = useState('');

  useEffect(() => {
    setHorariosPorDia(
      agruparHorariosPorDia(restaurante?.horariosFuncionamento)
    );
  }, [restaurante?.horariosFuncionamento]);

  function adicionarTurno(diaCodigo) {
    setHorariosPorDia((atual) => ({
      ...atual,
      [diaCodigo]: [
        ...(atual[diaCodigo] || []),
        { id: gerarIdHorario('turno'), horaAbertura: '', horaFechamento: '' },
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

    const { erros: errosValidacao, horariosFuncionamento } =
      validarEConverterHorariosPorDia(horariosPorDia);

    setErros(errosValidacao);

    if (errosValidacao.length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setSalvando(true);
      await atualizarHorariosFuncionamento(
        restaurante.id,
        horariosFuncionamento,
        token
      );
      await recarregarRestaurante();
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
    <>
      <form onSubmit={salvarHorarios} noValidate>
        <div className="pagina-estoque__cabecalho">
          <div>
            <h1 className="pagina-estoque__titulo">
              Horários de Funcionamento
            </h1>
            <p className="pagina-estoque__subtitulo">
              Configure os turnos de abertura e fechamento do restaurante para
              cada dia da semana
            </p>
          </div>

          <Button type="submit" variant="primario" disabled={salvando}>
            <Save size={16} />
            <span>{salvando ? 'Salvando...' : 'Salvar Horários'}</span>
          </Button>
        </div>

        <div className="horarios__aviso" role="note">
          <Info size={18} className="horarios__aviso-icone" />
          <p className="horarios__aviso-texto">
            <strong>Atenção:</strong> os horários não devem atravessar a
            madrugada. Caso o restaurante funcione após a meia-noite, divida o
            turno entre os dias (por exemplo: <strong>18:00 às 23:59</strong> na
            Sexta-feira e <strong>00:00 às 02:00</strong> no Sábado).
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

        <div className="horarios__lista-dias">
          {DIAS_SEMANA_SEG_A_DOM.map((dia) => {
            const turnos = horariosPorDia[dia.codigo] || [];

            return (
              <section key={dia.codigo} className="horarios__cartao-dia">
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
                          onClick={() => removerTurno(dia.codigo, turno.id)}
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
      </form>

      <Toast
        visivel={Boolean(mensagemToast)}
        mensagem={mensagemToast}
        posicao="topo-centro"
        duracaoMs={1500}
        aoFechar={() => setMensagemToast('')}
      />
    </>
  );
}
