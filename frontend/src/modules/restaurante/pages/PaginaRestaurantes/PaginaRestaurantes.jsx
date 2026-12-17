import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Pencil, Plus, UtensilsCrossed } from 'lucide-react';
import { Button, Toast } from '@/components/ui';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { CabecalhoRestaurantes } from '@/modules/restaurante/components/CabecalhoRestaurantes/CabecalhoRestaurantes';
import { listarMeusRestaurantes } from '@/modules/restaurante/services/RestauranteService';
import './PaginaRestaurantes.css';
import { resolverUrlRecurso } from '@/utils/urlUtils';

function CartaoRestaurante({ restaurante, aoGerenciar, aoEditar }) {
  const [bannerFalhou, setBannerFalhou] = useState(false);
  const [logoFalhou, setLogoFalhou] = useState(false);

  console.log(restaurante)

  const inicialNome = (restaurante.nome || 'R').trim().charAt(0).toUpperCase();
  const mostrarBanner = Boolean(restaurante.bannerUrl && !bannerFalhou);
  const mostrarLogo = Boolean(restaurante.logoUrl && !logoFalhou);

  return (
    <article
      className="cartao-restaurante"
      onClick={() => aoGerenciar(restaurante)}
    >
      <div className="cartao-restaurante__banner">
        {mostrarBanner ? (
          <img
            src={resolverUrlRecurso(restaurante.bannerUrl)}
            alt={`Banner de ${restaurante.nome}`}
            className="cartao-restaurante__banner-img"
            onError={() => setBannerFalhou(true)}
          />
        ) : (
          <div className="cartao-restaurante__banner-placeholder" />
        )}

        <div className="cartao-restaurante__badges">
          <span
            className={`cartao-restaurante__badge ${
              restaurante.aberto
                ? 'cartao-restaurante__badge--aberto'
                : 'cartao-restaurante__badge--fechado'
            }`}
          >
            {restaurante.aberto ? 'Aberto' : 'Fechado'}
          </span>

          <span
            className={`cartao-restaurante__badge ${
              restaurante.ativo
                ? 'cartao-restaurante__badge--ativo'
                : 'cartao-restaurante__badge--inativo'
            }`}
          >
            {restaurante.ativo ? 'Ativo' : 'Inativo'}
          </span>
        </div>
      </div>

      <div className="cartao-restaurante__corpo">
        <div className="cartao-restaurante__logo-wrapper">
          {mostrarLogo ? (
            <img
              src={resolverUrlRecurso(restaurante.logoUrl)}
              alt={`Logo de ${restaurante.nome}`}
              className="cartao-restaurante__logo-img"
              onError={() => setLogoFalhou(true)}
            />
          ) : (
            <span className="cartao-restaurante__logo-inicial">
              {inicialNome}
            </span>
          )}
        </div>

        <h2 className="cartao-restaurante__nome">{restaurante.nome}</h2>

        <div className="cartao-restaurante__rodape">
          <button
            type="button"
            className="cartao-restaurante__btn-gerenciar"
            onClick={(evento) => {
              evento.stopPropagation();
              aoGerenciar(restaurante);
            }}
          >
            <span>Gerenciar</span>
            <ArrowRight size={15} className="cartao-restaurante__seta" />
          </button>

          <button
            type="button"
            className="cartao-restaurante__btn-editar"
            onClick={(evento) => {
              evento.stopPropagation();
              aoEditar(restaurante);
            }}
          >
            <Pencil size={14} />
            <span>Editar</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function PaginaRestaurantes() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [restaurantes, setRestaurantes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroGeral, setErroGeral] = useState('');
  const [mensagemToast, setMensagemToast] = useState('');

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

  function gerenciarRestaurante(restaurante) {
    navigate(`/restaurantes/${restaurante.id}`);
  }

  function editarRestaurante(restaurante) {
    navigate(`/restaurantes/${restaurante.id}/editar`);
  }

  const temRestaurantesInativos = restaurantes.some(
    (restaurante) => restaurante.ativo === false
  );

  return (
    <div className="pagina-restaurantes">
      <CabecalhoRestaurantes />

      <main className="pagina-restaurantes__conteudo">
        <div className="pagina-restaurantes__cabecalho">
          <div>
            <h1 className="pagina-restaurantes__titulo">Meus Restaurantes</h1>
              <p className="pagina-restaurantes__subtitulo">
                Selecione um restaurante para acessar o painel de gestão ou
              cadastre um novo estabelecimento
              </p>
          </div>

          {temRestaurantesInativos && (
          <div className="pagina-restaurantes__alerta-erro" role="alert">
            Você tem restaurantes inativos. Cadastre ao menos um horário de
            funcionamento, um cardápio e um item antes de começar a operação
          </div>
        )}

          <Button
            type="button"
            variant="primario"
            onClick={() => navigate('/restaurantes/novo')}
          >
            <Plus size={16} />
            <span>Novo Restaurante</span>
          </Button>
        </div>

        {erroGeral && (
          <div className="pagina-restaurantes__alerta-erro">{erroGeral}</div>
        )}

        {carregando ? (
          <div className="pagina-restaurantes__estado">
            Carregando seus restaurantes...
          </div>
        ) : restaurantes.length === 0 ? (
          <div className="pagina-restaurantes__vazio">
            <div className="pagina-restaurantes__vazio-icone" aria-hidden="true">
              <UtensilsCrossed size={28} />
            </div>
            <h2 className="pagina-restaurantes__vazio-titulo">
              Nenhum restaurante cadastrado
            </h2>
            <p className="pagina-restaurantes__vazio-texto">
              Crie seu primeiro restaurante para começar a gerenciar estoque,
              fichas técnicas e cardápios.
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
                aoGerenciar={gerenciarRestaurante}
                aoEditar={editarRestaurante}
              />
            ))}
          </section>
        )}
      </main>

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
