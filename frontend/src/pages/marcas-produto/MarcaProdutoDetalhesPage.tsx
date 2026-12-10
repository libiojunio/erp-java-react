import React from 'react';
import { CadastroSimplesDetalhesPage } from '../../components/common/CadastroSimplesDetalhesPage';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const MarcaProdutoDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Marca de Produto"
      artigoDefinido="a"
      rotaBase="/marcas-produto"
      endpointBase="/marcas-produto"
      queryKeyBase="marca-produto"
      labelCampoNome="Nome da Marca de Produto"
      maxLengthNome={LIMITES_CAMPOS.MARCA_PRODUTO}
    />
  );
};

export default MarcaProdutoDetalhesPage;
