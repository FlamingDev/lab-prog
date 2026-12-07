import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { CabecalhoRestaurantes } from '@/modules/restaurante/components/CabecalhoRestaurantes/CabecalhoRestaurantes';
import { FormularioRestaurante } from '@/modules/restaurante/components/FormularioRestaurante/FormularioRestaurante';
import { criarRestaurante } from '@/modules/restaurante/services/RestauranteService';
import './PaginaNovoRestaurante.css';
import { resolverUrlRecurso } from '@/utils/urlUtils';

export function PaginaNovoRestaurante() {
  const { token } = useAuth();
  const navigate = useNavigate();

  async function aoCriarRestaurante(dadosFormulario) {
    await criarRestaurante(dadosFormulario, token);

    navigate('/', {
      replace: true,
      state: { mensagemToast: 'Restaurante criado com sucesso' },
    });
  }

  return (
    <div className="pagina-novo-restaurante">
      <CabecalhoRestaurantes />

      <main className="pagina-novo-restaurante__conteudo">
        <button
          type="button"
          className="pagina-novo-restaurante__voltar"
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={16} />
          <span>Voltar para Meus Restaurantes</span>
        </button>

        <div className="pagina-novo-restaurante__cabecalho">
          <h1 className="pagina-novo-restaurante__titulo">Novo Restaurante</h1>
          <p className="pagina-novo-restaurante__subtitulo">
            Preencha os dados abaixo para cadastrar um novo restaurante na sua
            conta
          </p>
        </div>

        <FormularioRestaurante
          aoSubmeter={aoCriarRestaurante}
          aoCancelar={() => navigate('/')}
          textoBotaoSubmit="Cadastrar Restaurante"
          textoBotaoSalvando="Cadastrando..."
          resolveUri={resolverUrlRecurso}
        />
      </main>
    </div>
  );
}
