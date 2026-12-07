import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/modules/autenticacao/contexts/AuthContext';
import { CabecalhoRestaurantes } from '@/modules/restaurante/components/CabecalhoRestaurantes/CabecalhoRestaurantes';
import { FormularioRestaurante } from '@/modules/restaurante/components/FormularioRestaurante/FormularioRestaurante';
import {
  atualizarRestaurante,
  buscarRestaurantePorId,
} from '@/modules/restaurante/services/RestauranteService';
import './PaginaEditarRestaurante.css';
import { resolverUrlRecurso } from '@/utils/urlUtils';


export function PaginaEditarRestaurante() {
  const { token } = useAuth();
  const { restauranteId } = useParams();
  const navigate = useNavigate();

  const [restaurante, setRestaurante] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState('');

  const carregarRestaurante = useCallback(async () => {
    if (!token || !restauranteId) return;

    try {
      setCarregando(true);
      setErroCarregamento('');
      const dados = await buscarRestaurantePorId(restauranteId, token);
      setRestaurante(dados);
    } catch (err) {
      setErroCarregamento(
        err.message || 'Erro ao carregar os dados do restaurante.'
      );
    } finally {
      setCarregando(false);
    }
  }, [restauranteId, token]);

  useEffect(() => {
    carregarRestaurante();
  }, [carregarRestaurante]);

  async function aoSalvarAlteracoes(dadosFormulario) {
    await atualizarRestaurante(restauranteId, dadosFormulario, token);

    navigate('/', {
      replace: true,
      state: { mensagemToast: 'Restaurante atualizado com sucesso' },
    });
  }

  return (
    <div className="pagina-editar-restaurante">
      <CabecalhoRestaurantes />

      <main className="pagina-editar-restaurante__conteudo">
        <button
          type="button"
          className="pagina-editar-restaurante__voltar"
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={16} />
          <span>Voltar para Meus Restaurantes</span>
        </button>

        <div className="pagina-editar-restaurante__cabecalho">
          <h1 className="pagina-editar-restaurante__titulo">
            Editar Restaurante
          </h1>
          <p className="pagina-editar-restaurante__subtitulo">
            Atualize os dados do seu estabelecimento e salve as alterações
          </p>
        </div>

        {erroCarregamento && (
          <div className="pagina-editar-restaurante__alerta-erro">
            {erroCarregamento}
          </div>
        )}

        {carregando ? (
          <div className="pagina-editar-restaurante__carregando">
            Carregando dados do restaurante...
          </div>
        ) : (
          restaurante && (
            <FormularioRestaurante
              valoresIniciais={restaurante}
              aoSubmeter={aoSalvarAlteracoes}
              aoCancelar={() => navigate('/')}
              textoBotaoSubmit="Salvar Alterações"
              textoBotaoSalvando="Salvando..."
              resolveUri={resolverUrlRecurso}
            />
          )
        )}
      </main>
    </div>
  );
}
