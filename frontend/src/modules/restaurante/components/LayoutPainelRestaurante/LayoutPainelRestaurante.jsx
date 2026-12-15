import { useCallback, useEffect, useState } from 'react';
import {
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from 'react-router-dom';
import { PanelLeft } from 'lucide-react';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { BarraLateralEstoque } from '@/modules/estoque/components/BarraLateralEstoque/BarraLateralEstoque';
import {
  buscarPrimeiroRestauranteDoUsuario,
  buscarRestaurantePorId,
} from '@/modules/restaurante/services/RestauranteService';
import { resolverUrlRecurso } from '@/utils/urlUtils';
import '@/modules/estoque/pages/PaginaEstoque/PaginaEstoque.css';

const TITULOS_POR_ABA = {
  cardapio: 'Cardápios',
  horarios: 'Horários de Funcionamento',
  produtos: 'Produtos e Fichas Técnicas',
  ingredientes: 'Estoque',
};

function determinarAbaAtiva(pathname, abaEstoque) {
  if (pathname.endsWith('/cardapio')) return 'cardapio';
  if (pathname.endsWith('/horarios')) return 'horarios';
  return abaEstoque;
}

/**
 * Moldura única do painel administrativo de um restaurante.
 * Carrega os dados do restaurante uma única vez ao entrar no painel e mantém
 * a BarraLateral e a Topbar persistentes durante a navegação entre páginas filhas.
 */
export function LayoutPainelRestaurante() {
  const { token } = useAuth();
  const { restauranteId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarRecolhida, setSidebarRecolhida] = useState(true);
  const [abaEstoque, setAbaEstoque] = useState(
    location.state?.aba === 'produtos' ? 'produtos' : 'ingredientes'
  );
  const [restaurante, setRestaurante] = useState(null);
  const [carregandoRestaurante, setCarregandoRestaurante] = useState(true);
  const [erroRestaurante, setErroRestaurante] = useState('');

  useEffect(() => {
    if (location.state?.aba === 'produtos' || location.state?.aba === 'ingredientes') {
      setAbaEstoque(location.state.aba);
    }
  }, [location.state]);

  const carregarRestaurante = useCallback(async () => {
    if (!token) return;

    try {
      setCarregandoRestaurante(true);
      setErroRestaurante('');

      const dados = restauranteId
        ? await buscarRestaurantePorId(restauranteId, token)
        : await buscarPrimeiroRestauranteDoUsuario(token);

      if (!dados) {
        setRestaurante(null);
        setErroRestaurante(
          'Nenhum restaurante vinculado à sua conta foi encontrado.'
        );
        return;
      }

      setRestaurante(dados);
    } catch (err) {
      setErroRestaurante(
        err.message || 'Não foi possível carregar os dados do restaurante.'
      );
    } finally {
      setCarregandoRestaurante(false);
    }
  }, [restauranteId, token]);

  useEffect(() => {
    carregarRestaurante();
  }, [carregarRestaurante]);

  const idEfetivo = restaurante?.id || restauranteId;
  const abaAtiva = determinarAbaAtiva(location.pathname, abaEstoque);
  const naRotaEstoque = abaAtiva === 'ingredientes' || abaAtiva === 'produtos';

  function aoMudarAbaEstoque(novaAba) {
    setAbaEstoque(novaAba);
    if (!naRotaEstoque) {
      const destino = idEfetivo
        ? `/restaurantes/${idEfetivo}/estoque`
        : '/estoque';
      navigate(destino, { state: { aba: novaAba } });
    }
  }

  return (
    <div className="pagina-estoque">
      <BarraLateralEstoque
        restauranteId={idEfetivo}
        nomeRestaurante={restaurante?.nome}
        logoRestaurante={resolverUrlRecurso(restaurante?.logoUrl)}
        abaAtiva={abaAtiva}
        aoMudarAba={aoMudarAbaEstoque}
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
            {TITULOS_POR_ABA[abaAtiva] || 'Painel do Restaurante'}
          </span>
        </header>

        <main className="pagina-estoque__conteudo">
          {erroRestaurante ? (
            <div className="pagina-estoque__alerta-erro">{erroRestaurante}</div>
          ) : carregandoRestaurante ? (
            <div className="pagina-estoque__carregando">
              Carregando dados do restaurante...
            </div>
          ) : (
            restaurante && (
              <Outlet
                context={{
                  restaurante,
                  recarregarRestaurante: carregarRestaurante,
                  abaEstoque,
                  setAbaEstoque,
                }}
              />
            )
          )}
        </main>
      </div>
    </div>
  );
}

/**
 * Hook utilitário para as páginas filhas consumirem os dados já carregados do restaurante.
 */
export function usePainelRestaurante() {
  return useOutletContext();
}
