import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, UtensilsCrossed } from 'lucide-react';
import { Button, ModalConfirmacao, Toast } from '@/components/ui';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { CabecalhoRestaurantes } from '@/modules/restaurante/components/CabecalhoRestaurantes/CabecalhoRestaurantes';
import { CartaoRestaurante } from '@/modules/restaurante/components/CartaoRestaurante/CartaoRestaurante';
import {
  ativarRestaurante,
  desativarRestaurante,
  listarMeusRestaurantes,
} from '@/modules/restaurante/services/RestauranteService';
import './PaginaRestaurantes.css';

export function PaginaRestaurantes() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [restaurantes, setRestaurantes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroGeral, setErroGeral] = useState('');
  const [mensagemToast, setMensagemToast] = useState('');

  const [confirmacao, setConfirmacao] = useState(null); // { restaurante, ativar: boolean }
  const [processando, setProcessando] = useState(false);
  const [erroConfirmacao, setErroConfirmacao] = useState('');

  useEffect(() => {
    if (location.state?.mensagemToast) {
      setMensagemToast(location.state.mensagemToast);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const carregarRestaurantes = useCallback(async () => {
    if (!token) return;

    try {
      setCarregando(true);
      setErroGeral('');
      const lista = await listarMeusRestaurantes(token);
      setRestaurantes(lista);
    } catch (err) {
      setErroGeral(
        err.message || 'Erro ao carregar os restaurantes da sua conta.'
      );
    } finally {
      setCarregando(false);
    }
  }, [token]);

  useEffect(() => {
    carregarRestaurantes();
  }, [carregarRestaurantes]);

  async function confirmarMudancaStatus() {
    if (!confirmacao) return;
    const { restaurante, ativar } = confirmacao;

    try {
      setProcessando(true);
      setErroConfirmacao('');

      const atualizado = ativar
        ? await ativarRestaurante(restaurante.id, token)
        : await desativarRestaurante(restaurante.id, token);

      setRestaurantes((lista) =>
        lista.map((r) =>
          r.id === restaurante.id
            ? {
                ...r,
                ativo: atualizado.ativo,
                aberto: atualizado.aberto,
              }
            : r
        )
      );

      setConfirmacao(null);
      setMensagemToast(
        ativar ? 'Restaurante ativado com sucesso' : 'Restaurante desativado'
      );
    } catch (err) {
      setErroConfirmacao(
        err?.message || 'Não foi possível alterar o status do restaurante.'
      );
    } finally {
      setProcessando(false);
    }
  }

  const temRestaurantesInativos = restaurantes.some((r) => r.ativo === false);

  return (
    <div className="pagina-restaurantes">
      <CabecalhoRestaurantes />

      <main className="pagina-restaurantes__conteudo">
        <div className="pagina-restaurantes__cabecalho">
          <div>
            <h1 className="pagina-restaurantes__titulo">Meus Restaurantes</h1>
            <p className="pagina-restaurantes__subtitulo">
              Selecione um restaurante para gerenciar ou cadastre um novo
              estabelecimento
            </p>
          </div>

          <Button
            type="button"
            variant="primario"
            onClick={() => navigate('/restaurantes/novo')}
          >
            <Plus size={16} />
            <span>Novo Restaurante</span>
          </Button>
        </div>

        {temRestaurantesInativos && (
          <div className="pagina-restaurantes__alerta-erro" role="alert">
            Você tem restaurantes inativos. Siga o próximo passo indicado no
            cartão do restaurante para iniciar a operação.
          </div>
        )}

        {erroGeral && (
          <div className="pagina-restaurantes__alerta-erro">{erroGeral}</div>
        )}

        {carregando ? (
          <div className="pagina-restaurantes__estado">
            Carregando seus restaurantes...
          </div>
        ) : restaurantes.length === 0 ? (
          <div className="pagina-restaurantes__vazio">
            <div
              className="pagina-restaurantes__vazio-icone"
              aria-hidden="true"
            >
              <UtensilsCrossed size={28} />
            </div>
            <h2 className="pagina-restaurantes__vazio-titulo">
              Nenhum restaurante cadastrado
            </h2>
            <p className="pagina-restaurantes__vazio-texto">
              Crie seu primeiro restaurante para gerenciar estoque, fichas
              técnicas e cardápios.
            </p>
            <Button
              type="button"
              variant="primario"
              onClick={() => navigate('/restaurantes/novo')}
            >
              <Plus size={16} />
              <span>Cadastrar Primeiro Restaurante</span>
            </Button>
          </div>
        ) : (
          <section
            className="pagina-restaurantes__grade"
            aria-label="Lista de restaurantes"
          >
            {restaurantes.map((restaurante) => (
              <CartaoRestaurante
                key={restaurante.id}
                restaurante={restaurante}
                aoGerenciar={(r) => navigate(`/restaurantes/${r.id}`)}
                aoEditar={(r) => navigate(`/restaurantes/${r.id}/editar`)}
                aoNavegarPasso={(rota) => navigate(rota)}
                aoSolicitarAtivacao={(r) => {
                  setErroConfirmacao('');
                  setConfirmacao({ restaurante: r, ativar: true });
                }}
                aoSolicitarDesativacao={(r) => {
                  setErroConfirmacao('');
                  setConfirmacao({ restaurante: r, ativar: false });
                }}
              />
            ))}
          </section>
        )}
      </main>

      <ModalConfirmacao
        aberto={Boolean(confirmacao)}
        titulo={
          confirmacao?.ativar ? 'Ativar restaurante' : 'Desativar restaurante'
        }
        mensagem={
          confirmacao?.ativar
            ? `Deseja ativar "${confirmacao.restaurante.nome}"? Seu restaurante ficará público e passará a operar conforme os horários cadastrados.`
            : `Deseja desativar "${confirmacao?.restaurante.nome}"? Ele deixará de aparecer para os clientes até ser ativado novamente.`
        }
        erro={erroConfirmacao}
        textoConfirmar={
          confirmacao?.ativar ? 'Ativar restaurante' : 'Desativar'
        }
        varianteConfirmar={confirmacao?.ativar ? 'sucesso' : 'perigo'}
        processando={processando}
        aoConfirmar={confirmarMudancaStatus}
        aoFechar={() => setConfirmacao(null)}
      />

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
