import React from 'react';
import { CadastroSimplesDetalhesPage } from '../components/common/CadastroSimplesDetalhesPage';
import { LIMITES_CAMPOS } from '../utils/mascaras';

export const FormaPagamentoDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Forma de Pagamento"
      artigoDefinido="a"
      rotaBase="/formas-pagamento"
      endpointBase="/formas-pagamento"
      queryKeyBase="forma-pagamento"
      labelCampoNome="Nome da Forma de Pagamento"
      maxLengthNome={LIMITES_CAMPOS.FORMA_PAGAMENTO}
    />
  );
};

export default FormaPagamentoDetalhesPage;
