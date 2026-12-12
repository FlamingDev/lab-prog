import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import './BarraLateralEstoque.css';

export function BarraLateralEstoque({
  restauranteId,
  nomeRestaurante,
  logoRestaurante,
  abaAtiva,
  aoMudarAba,
  recolhida,
  aoMudarRecolhida,
}) {
  const { usuarioLogado, encerrarSessao } = useAuth();
  const navigate = useNavigate();
  const asideRef = useRef(null);
  const [recolhidaInterna, setRecolhidaInterna] = useState(true);

  const estaRecolhida = recolhida ?? recolhidaInterna;

  const definirRecolhida = useCallback(
    (valor) => {
      if (aoMudarRecolhida) {
        aoMudarRecolhida(valor);
      } else {
        setRecolhidaInterna(valor);
      }
    },
    [aoMudarRecolhida]
  );

  useLayoutEffect(() => {
    if (asideRef.current?.matches(':hover')) {
      definirRecolhida(false);
    }
  }, [definirRecolhida]);

  function selecionarSecaoEstoque(aba) {
    if (aoMudarAba) {
      aoMudarAba(aba);
    } else if (restauranteId) {
      navigate(`/restaurantes/${restauranteId}/estoque`, { state: { aba } });
    } else {
      navigate('/estoque', { state: { aba } });
    }
  }

  function navegarParaCategorias() {
    if (restauranteId) {
      navigate(`/restaurantes/${restauranteId}/categorias`);
    } else {
      navigate('/categorias');
    }
  }

  return (
    <aside
      ref={asideRef}
      className={`barra-lateral ${
        estaRecolhida ? 'barra-lateral--recolhida' : ''
      }`.trim()}
      onMouseEnter={() => definirRecolhida(false)}
      onMouseMove={() => {
        if (estaRecolhida) {
          definirRecolhida(false);
        }
      }}
      onMouseLeave={() => definirRecolhida(true)}
    >
      {/* Topo: Marca / Restaurante */}
      <div className="barra-lateral__topo">
        {logoRestaurante ? (
          <img
            src={logoRestaurante}
            alt="Logo Restaurante"
            className="barra-lateral__logo-img"
            width="34"
            height="34"
          />
        ) : (
          <div className="barra-lateral__logo" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
              <path d="M7 2v20" />
              <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
            </svg>
          </div>
        )}
        <div className="barra-lateral__marca-textos">
          <span className="barra-lateral__marca-nome">{nomeRestaurante}</span>
          <span className="barra-lateral__marca-sub">Sistema de Gestão</span>
        </div>
      </div>

      {/* Menu Principal */}
      <nav className="barra-lateral__nav">
        <span className="barra-lateral__secao-titulo">Menu Principal</span>

        <ul className="barra-lateral__lista">
          <li>
            <button
              type="button"
              className="barra-lateral__item"
              onClick={() => navigate('/')}
              title="Meus Restaurantes"
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span className="barra-lateral__item-texto">
                Meus Restaurantes
              </span>
            </button>
          </li>

          <li>
            <button
              type="button"
              className={`barra-lateral__item ${
                abaAtiva === 'categorias' ? 'barra-lateral__item--ativo' : ''
              }`.trim()}
              onClick={navegarParaCategorias}
              title="Categorias"
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <line x1="7" y1="7" x2="7.01" y2="7" />
              </svg>
              <span className="barra-lateral__item-texto">Categorias</span>
            </button>
          </li>

          <li>
            <button
              type="button"
              className={`barra-lateral__item ${
                abaAtiva === 'ingredientes' ? 'barra-lateral__item--ativo' : ''
              }`.trim()}
              onClick={() => selecionarSecaoEstoque('ingredientes')}
              title="Estoque (Insumos)"
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
              <span className="barra-lateral__item-texto">
                Estoque (Insumos)
              </span>
            </button>
          </li>

          <li>
            <button
              type="button"
              className={`barra-lateral__item ${
                abaAtiva === 'produtos' ? 'barra-lateral__item--ativo' : ''
              }`.trim()}
              onClick={() => selecionarSecaoEstoque('produtos')}
              title="Produtos e Fichas Técnicas"
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span className="barra-lateral__item-texto">
                Produtos e Fichas Técnicas
              </span>
            </button>
          </li>

          {restauranteId && (
            <li>
              <button
                type="button"
                className={`barra-lateral__item ${
                  abaAtiva === 'horarios' ? 'barra-lateral__item--ativo' : ''
                }`.trim()}
                onClick={() =>
                  navigate(`/restaurantes/${restauranteId}/horarios`)
                }
                title="Horários de Funcionamento"
              >
                <Clock size={17} />
                <span className="barra-lateral__item-texto">
                  Horários de Funcionamento
                </span>
              </button>
            </li>
          )}
        </ul>
      </nav>

      {/* Rodapé com o usuário realmente logado */}
      <div className="barra-lateral__rodape">
        <div className="barra-lateral__usuario">
          <div className="barra-lateral__avatar">
            {usuarioLogado?.inicial || 'U'}
          </div>
          <div className="barra-lateral__usuario-dados">
            <span
              className="barra-lateral__usuario-email"
              title={usuarioLogado?.identificador}
            >
              {usuarioLogado?.identificador || 'Usuário'}
            </span>
            <span className="barra-lateral__usuario-cargo">Admin</span>
          </div>
        </div>

        <button
          type="button"
          className="barra-lateral__sair"
          onClick={encerrarSessao}
          title="Sair da conta"
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span className="barra-lateral__sair-texto">Sair</span>
        </button>
      </div>
    </aside>
  );
}
