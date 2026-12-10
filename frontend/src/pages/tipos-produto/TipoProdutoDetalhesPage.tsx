import React from 'react';
import { CadastroSimplesDetalhesPage } from '../../components/common/CadastroSimplesDetalhesPage';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const TipoProdutoDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Tipo de Produto"
      artigoDefinido="o"
      rotaBase="/tipos-produto"
      endpointBase="/tipos-peca"
      queryKeyBase="tipo-peca"
      labelCampoNome="Nome do Tipo de Produto"
      maxLengthNome={LIMITES_CAMPOS.TIPO_PECA}
    />
  );
};

export default TipoProdutoDetalhesPage;
