import React from 'react';
import { CadastroSimplesPage } from '../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../constants/textos';
import { LIMITES_CAMPOS } from '../utils/mascaras';

export const FormasPagamentoPage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Formas de Pagamento"
      subtitulo="Gerenciamento das formas de pagamento utilizadas nas vendas"
      textoBotaoNovo="Nova Forma de Pagamento"
      tituloColunaNome="Forma de Pagamento"
      labelCampoNome="Nome da Forma de Pagamento"
      maxLengthNome={LIMITES_CAMPOS.FORMA_PAGAMENTO}
      rotaBase="/formas-pagamento"
      endpointBase="/formas-pagamento"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_FORMAS_PAGAMENTO}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_FORMAS_PAGAMENTO}
    />
  );
};

export default FormasPagamentoPage;
