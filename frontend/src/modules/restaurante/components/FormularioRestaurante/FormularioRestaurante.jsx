import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui';
import './FormularioRestaurante.css';
import { 
  agruparHorariosEmFaixas,
  criarFaixaHorarioPadrao,
  SeletorHorariosFuncionamento,
  validarEConverterFaixasParaBackend,} from '@/modules/cardapio/components/SeletorHorariosFuncionamento/SeletorHorariosFuncionamento';

function extrairCepInicial(endereco) {
  if (!endereco?.cep) return '';
  if (typeof endereco.cep === 'object') {
    return endereco.cep.cep || '';
  }
  return String(endereco.cep);
}

export function FormularioRestaurante({
  valoresIniciais = null,
  aoSubmeter,
  aoCancelar,
  textoBotaoSubmit = 'Salvar Restaurante',
  textoBotaoSalvando = 'Salvando...',
  resolveUri
}) {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [telefone, setTelefone] = useState('');
  const [valorMinimoPedido, setValorMinimoPedido] = useState('');
  const [logoArquivo, setLogoArquivo] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerArquivo, setBannerArquivo] = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');

  const [cep, setCep] = useState('');
  const [logradouro, setLogradouro] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [complemento, setComplemento] = useState('');

  const [erros, setErros] = useState([]);
  const [salvando, setSalvando] = useState(false);

  const [faixasHorario, setFaixasHorario] = useState(() => [
    criarFaixaHorarioPadrao(),
  ]);

  // Preenche o formulário automaticamente quando valoresIniciais são fornecidos (ex: edição)
  useEffect(() => {
    if (!valoresIniciais) return;

    setNome(valoresIniciais.nome || '');
    setDescricao(valoresIniciais.descricao || '');
    setTelefone(valoresIniciais.telefone || '');
    setValorMinimoPedido(
      valoresIniciais.valorMinimoPedido !== null &&
        valoresIniciais.valorMinimoPedido !== undefined
        ? String(valoresIniciais.valorMinimoPedido)
        : ''
    );
    setLogoArquivo(null);
    setLogoPreview(valoresIniciais.logoUrl || '');
    setBannerArquivo(null);
    setBannerPreview(valoresIniciais.bannerUrl || '');

    setCep(extrairCepInicial(valoresIniciais.endereco));
    setLogradouro(valoresIniciais.endereco?.logradouro || '');
    setNumero(valoresIniciais.endereco?.numero || '');
    setBairro(valoresIniciais.endereco?.bairro || '');
    setComplemento(valoresIniciais.endereco?.complemento || '');
    setFaixasHorario(
      agruparHorariosEmFaixas(valoresIniciais.horariosFuncionamento)
    );
    setErros([]);
  }, [valoresIniciais]);

  useEffect(() => {
    return () => {
      if (logoPreview.startsWith('blob:')) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  useEffect(() => {
    return () => {
      if (bannerPreview.startsWith('blob:')) URL.revokeObjectURL(bannerPreview);
    };
  }, [bannerPreview]);

  function aoSelecionarLogo(evento) {
    const arquivo = evento.target.files?.[0] || null;
    if (logoPreview.startsWith('blob:')) URL.revokeObjectURL(logoPreview);
    setLogoArquivo(arquivo);
    setLogoPreview(arquivo ? URL.createObjectURL(arquivo) : '');
  }

  function removerLogo() {
    if (logoPreview.startsWith('blob:')) URL.revokeObjectURL(logoPreview);
    setLogoArquivo(null);
    setLogoPreview('');
  }

  function aoSelecionarBanner(evento) {
    const arquivo = evento.target.files?.[0] || null;
    if (bannerPreview.startsWith('blob:')) URL.revokeObjectURL(bannerPreview);
    setBannerArquivo(arquivo);
    setBannerPreview(arquivo ? URL.createObjectURL(arquivo) : '');
  }

  function removerBanner() {
    if (bannerPreview.startsWith('blob:')) URL.revokeObjectURL(bannerPreview);
    setBannerArquivo(null);
    setBannerPreview('');
  }

  async function handleSubmit(evento) {
    evento.preventDefault();

    const errosForm = [];

    if (!nome.trim()) {
      errosForm.push('Informe o nome do restaurante.');
    }

    const telefoneDigitos = telefone.replace(/\D/g, '');
    if (telefoneDigitos.length < 10 || telefoneDigitos.length > 11) {
      errosForm.push(
        'Informe um telefone válido com 10 ou 11 dígitos (DDD + número).'
      );
    }

    if (valorMinimoPedido !== '' && Number(valorMinimoPedido) < 0) {
      errosForm.push('O valor mínimo do pedido não pode ser negativo.');
    }

    const cepLimpo = cep.trim();
    if (!/^\d{5}-?\d{3}$/.test(cepLimpo)) {
      errosForm.push('Informe um CEP válido (ex: 01001-000 ou 01001000).');
    }

    if (!logradouro.trim()) {
      errosForm.push('Informe o logradouro.');
    }

    if (!numero.trim()) {
      errosForm.push('Informe o número do endereço.');
    }

    if (!bairro.trim()) {
      errosForm.push('Informe o bairro.');
    }

    let horariosFuncionamento = [];
    if (faixasHorario.length > 0) {
      const resultado = validarEConverterFaixasParaBackend(faixasHorario, {
        exigirAoMenosUm: false,
      });
      if (resultado.erro) {
        errosForm.push(...resultado.erros);
      } else {
        horariosFuncionamento = resultado.horariosFuncionamento;
      }
    }

    setErros(errosForm);

    if (errosForm.length > 0) {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
      return;
    }

    try {
      setSalvando(true);

      await aoSubmeter({
        nome,
        descricao,
        telefone: telefoneDigitos,
        valorMinimoPedido,
        logoArquivo,
        bannerArquivo,
        endereco: {
          cep: cepLimpo,
          logradouro,
          numero,
          bairro,
          complemento,
        },
        horariosFuncionamento
      });
    } catch (err) {
      setErros([err.message || 'Erro ao salvar restaurante.']);
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form
      className="formulario-restaurante"
      onSubmit={handleSubmit}
      noValidate
    >
      {erros.length > 0 && (
        <div className="formulario-restaurante__erro">
          <ul className="formulario-restaurante__lista-erros">
            {erros.map((mensagem) => (
              <li key={mensagem}>{mensagem}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Seção 1: Dados Gerais */}
      <section className="formulario-restaurante__secao">
        <h2 className="formulario-restaurante__secao-titulo">Dados Gerais</h2>

        <div className="formulario-restaurante__grade">
          <div className="formulario-restaurante__campo formulario-restaurante__campo--largura-total">
            <label htmlFor="rest-nome" className="formulario-restaurante__label">
              Nome do Restaurante *
            </label>
            <input
              id="rest-nome"
              type="text"
              maxLength={120}
              className="formulario-restaurante__input"
              placeholder="Ex: Hamburgueria Artesanal do Chef"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="formulario-restaurante__campo">
            <label
              htmlFor="rest-telefone"
              className="formulario-restaurante__label"
            >
              Telefone (DDD + número) *
            </label>
            <input
              id="rest-telefone"
              type="tel"
              className="formulario-restaurante__input"
              placeholder="Ex: 11999998888"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />
          </div>

          <div className="formulario-restaurante__campo">
            <label
              htmlFor="rest-valor-minimo"
              className="formulario-restaurante__label"
            >
              Valor Mínimo do Pedido (R$) (opcional)
            </label>
            <input
              id="rest-valor-minimo"
              type="number"
              step="1.0"
              min="0"
              className="formulario-restaurante__input"
              placeholder="Ex: 25.00"
              value={valorMinimoPedido}
              onChange={(e) => setValorMinimoPedido(e.target.value)}
            />
          </div>

          <div className="formulario-restaurante__campo formulario-restaurante__campo--largura-total">
            <label
              htmlFor="rest-descricao"
              className="formulario-restaurante__label"
            >
              Descrição (opcional)
            </label>
            <textarea
              id="rest-descricao"
              rows={3}
              maxLength={500}
              className="formulario-restaurante__textarea"
              placeholder="Fale brevemente sobre o restaurante"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Seção 2: Identidade Visual */}
      <section className="formulario-restaurante__secao">
        <h2 className="formulario-restaurante__secao-titulo">
          Identidade Visual (opcional)
        </h2>

        <div className="formulario-restaurante__grade">
          <div className="formulario-restaurante__campo">
            <span className="formulario-restaurante__label">
              Logo do Restaurante
            </span>

            {!logoPreview ? (
              <label
                htmlFor="rest-logo"
                className="formulario-restaurante__upload"
              >
                <input
                  id="rest-logo"
                  type="file"
                  accept="image/*"
                  className="formulario-restaurante__input-arquivo"
                  onChange={aoSelecionarLogo}
                />
                <Upload size={22} className="formulario-restaurante__upload-icone" />
                <span className="formulario-restaurante__upload-texto">
                  Selecionar imagem da logo
                </span>
                <span className="formulario-restaurante__upload-dica">
                  PNG, JPG ou WEBP
                </span>
              </label>
            ) : (
              <div className="formulario-restaurante__preview-box">
                <img
                  src={resolveUri(logoPreview)}
                  alt="Pré-visualização da logo"
                  className="formulario-restaurante__preview-img formulario-restaurante__preview-img--logo"
                />
                <div className="formulario-restaurante__preview-info">
                  <span
                    className="formulario-restaurante__preview-nome"
                    title={logoArquivo?.name || 'Imagem atual da logo'}
                  >
                    {logoArquivo?.name || 'Imagem atual'}
                  </span>
                  <button
                    type="button"
                    className="formulario-restaurante__preview-remover"
                    onClick={removerLogo}
                  >
                    Remover imagem
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="formulario-restaurante__campo">
            <span className="formulario-restaurante__label">
              Banner do Restaurante
            </span>

            {!bannerPreview ? (
              <label
                htmlFor="rest-banner"
                className="formulario-restaurante__upload"
              >
                <input
                  id="rest-banner"
                  type="file"
                  accept="image/*"
                  className="formulario-restaurante__input-arquivo"
                  onChange={aoSelecionarBanner}
                />
                <Upload size={22} className="formulario-restaurante__upload-icone" />
                <span className="formulario-restaurante__upload-texto">
                  Selecionar imagem do banner
                </span>
                <span className="formulario-restaurante__upload-dica">
                  PNG, JPG ou WEBP
                </span>
              </label>
            ) : (
              <div className="formulario-restaurante__preview-box">
                <img
                  src={resolveUri(bannerPreview)}
                  alt="Pré-visualização do banner"
                  className="formulario-restaurante__preview-img formulario-restaurante__preview-img--banner"
                />
                <div className="formulario-restaurante__preview-info">
                  <span
                    className="formulario-restaurante__preview-nome"
                    title={bannerArquivo?.name || 'Imagem atual do banner'}
                  >
                    {bannerArquivo?.name || 'Imagem atual'}
                  </span>
                  <button
                    type="button"
                    className="formulario-restaurante__preview-remover"
                    onClick={removerBanner}
                  >
                    Remover imagem
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Seção 3: Endereço */}
      <section className="formulario-restaurante__secao">
        <h2 className="formulario-restaurante__secao-titulo">Endereço</h2>

        <div className="formulario-restaurante__grade">
          <div className="formulario-restaurante__campo">
            <label htmlFor="rest-cep" className="formulario-restaurante__label">
              CEP *
            </label>
            <input
              id="rest-cep"
              type="text"
              maxLength={9}
              className="formulario-restaurante__input"
              placeholder="Ex: 01001-000"
              value={cep}
              onChange={(e) => setCep(e.target.value)}
            />
          </div>

          <div className="formulario-restaurante__campo">
            <label
              htmlFor="rest-bairro"
              className="formulario-restaurante__label"
            >
              Bairro *
            </label>
            <input
              id="rest-bairro"
              type="text"
              className="formulario-restaurante__input"
              placeholder="Ex: Centro"
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
            />
          </div>

          <div className="formulario-restaurante__campo">
            <label
              htmlFor="rest-logradouro"
              className="formulario-restaurante__label"
            >
              Logradouro *
            </label>
            <input
              id="rest-logradouro"
              type="text"
              className="formulario-restaurante__input"
              placeholder="Ex: Rua das Flores"
              value={logradouro}
              onChange={(e) => setLogradouro(e.target.value)}
            />
          </div>

          <div className="formulario-restaurante__campo">
            <label
              htmlFor="rest-numero"
              className="formulario-restaurante__label"
            >
              Número *
            </label>
            <input
              id="rest-numero"
              type="text"
              className="formulario-restaurante__input"
              placeholder="Ex: 123"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
            />
          </div>

          <div className="formulario-restaurante__campo formulario-restaurante__campo--largura-total">
            <label
              htmlFor="rest-complemento"
              className="formulario-restaurante__label"
            >
              Complemento (opcional)
            </label>
            <input
              id="rest-complemento"
              type="text"
              className="formulario-restaurante__input"
              placeholder="Ex: Loja 2, Térreo"
              value={complemento}
              onChange={(e) => setComplemento(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="formulario-restaurante__secao">
        <h2 className='formulario-restaurante__secao-titulo'>Horários de Funcionamento (opcional)</h2>
        <p className="pagina-novo-restaurante__subtitulo">Preencha os horários de funcionamento do seu restaurante ou cadastre-os depois.</p>
        <SeletorHorariosFuncionamento
          faixas={faixasHorario}
          setFaixas={setFaixasHorario}
        />
      </section>

      <div className="formulario-restaurante__rodape">
        {aoCancelar && (
          <Button
            type="button"
            variant="secundario"
            onClick={aoCancelar}
            disabled={salvando}
          >
            Cancelar
          </Button>
        )}
        <Button type="submit" variant="primario" disabled={salvando}>
          {salvando ? textoBotaoSalvando : textoBotaoSubmit}
        </Button>
      </div>
    </form>
  );
}
