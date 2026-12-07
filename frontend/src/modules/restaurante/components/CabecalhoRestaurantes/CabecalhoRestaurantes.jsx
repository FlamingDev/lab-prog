import { useNavigate } from 'react-router-dom';
import { LogOut, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import './CabecalhoRestaurantes.css';

export function CabecalhoRestaurantes() {
  const { usuarioLogado, encerrarSessao } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="cabecalho-restaurantes">
      <div className="cabecalho-restaurantes__conteudo">
        <button
          type="button"
          className="cabecalho-restaurantes__marca"
          onClick={() => navigate('/')}
        >
          <div className="cabecalho-restaurantes__logo" aria-hidden="true">
            <UtensilsCrossed size={20} />
          </div>
          <div className="cabecalho-restaurantes__marca-textos">
            <span className="cabecalho-restaurantes__marca-nome">Sistema de Gestão de Restaurantes</span>

          </div>
        </button>

        <div className="cabecalho-restaurantes__acoes">
          <div className="cabecalho-restaurantes__usuario">
            <div className="cabecalho-restaurantes__avatar">
              {usuarioLogado?.inicial || 'U'}
            </div>
            <div className="cabecalho-restaurantes__usuario-dados">
              <span
                className="cabecalho-restaurantes__usuario-email"
                title={usuarioLogado?.identificador}
              >
                {usuarioLogado?.identificador || 'Usuário'}
              </span>
              <span className="cabecalho-restaurantes__usuario-cargo">Admin</span>
            </div>
          </div>

          <button
            type="button"
            className="cabecalho-restaurantes__sair"
            onClick={encerrarSessao}
            title="Sair da conta"
          >
            <LogOut size={16} />
            <span>Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
}
