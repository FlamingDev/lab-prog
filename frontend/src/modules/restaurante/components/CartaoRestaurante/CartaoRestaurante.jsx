import { useState } from 'react';
import { ArrowRight, Pencil, Power, PowerOff } from 'lucide-react';
import { resolverUrlRecurso } from '@/utils/urlUtils';

function obterProximoPasso(restaurante) {
  if (!restaurante.possuiHorario) {
    return {
      texto: 'Cadastrar horários de funcionamento',
      rota: `/restaurantes/${restaurante.id}/horarios`,
    };
  }
  if (!restaurante.possuiCardapioComItem) {
    return {
      texto: 'Cadastrar cardápio com item',
      rota: `/restaurantes/${restaurante.id}/cardapio`,
    };
  }
  return null;
}

export function CartaoRestaurante({
  restaurante,
  aoGerenciar,
  aoEditar,
  aoNavegarPasso,
  aoSolicitarAtivacao,
  aoSolicitarDesativacao,
}) {
  const [bannerFalhou, setBannerFalhou] = useState(false);
  const [logoFalhou, setLogoFalhou] = useState(false);

  const inicialNome = (restaurante.nome || 'R').trim().charAt(0).toUpperCase();
  const mostrarBanner = Boolean(restaurante.bannerUrl && !bannerFalhou);
  const mostrarLogo = Boolean(restaurante.logoUrl && !logoFalhou);
  const estaAtivo = Boolean(restaurante.ativo);
  const proximoPasso = !estaAtivo ? obterProximoPasso(restaurante) : null;
  const prontoParaAtivar = !estaAtivo && !proximoPasso;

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
          {estaAtivo && (
            <span
              className={`cartao-restaurante__badge ${
                restaurante.aberto
                  ? 'cartao-restaurante__badge--aberto'
                  : 'cartao-restaurante__badge--fechado'
              }`}
            >
              {restaurante.aberto ? 'Aberto' : 'Fechado'}
            </span>
          )}

          <span
            className={`cartao-restaurante__badge ${
              estaAtivo
                ? 'cartao-restaurante__badge--ativo'
                : 'cartao-restaurante__badge--inativo'
            }`}
          >
            {estaAtivo ? 'Ativo' : 'Inativo'}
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

        {proximoPasso && (
          <button
            type="button"
            className="cartao-restaurante__proximo-passo"
            onClick={(e) => {
              e.stopPropagation();
              aoNavegarPasso(proximoPasso.rota);
            }}
          >
            <span>Próximo passo: {proximoPasso.texto}</span>
            <ArrowRight size={14} />
          </button>
        )}

        {prontoParaAtivar && (
          <button
            type="button"
            className="cartao-restaurante__btn-ativar"
            onClick={(e) => {
              e.stopPropagation();
              aoSolicitarAtivacao(restaurante);
            }}
          >
            <Power size={15} />
            <span>Ativar restaurante</span>
          </button>
        )}

        <div className="cartao-restaurante__rodape">
          <button
            type="button"
            className="cartao-restaurante__btn-gerenciar"
            onClick={(e) => {
              e.stopPropagation();
              aoGerenciar(restaurante);
            }}
          >
            <span>Gerenciar</span>
            <ArrowRight size={15} className="cartao-restaurante__seta" />
          </button>

          <div className="cartao-restaurante__acoes-rodape">
            {estaAtivo && (
              <button
                type="button"
                className="cartao-restaurante__btn-desativar"
                onClick={(e) => {
                  e.stopPropagation();
                  aoSolicitarDesativacao(restaurante);
                }}
                title="Desativar restaurante"
              >
                <PowerOff size={13} />
                <span>Desativar</span>
              </button>
            )}

            <button
              type="button"
              className="cartao-restaurante__btn-editar"
              onClick={(e) => {
                e.stopPropagation();
                aoEditar(restaurante);
              }}
            >
              <Pencil size={14} />
              <span>Editar</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
