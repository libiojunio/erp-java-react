import React from 'react';
import { CadastroSimplesDetalhesPage } from '../../components/common/CadastroSimplesDetalhesPage';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const TipoProdutoDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Tipo de Produto"
      artigoDefinido="o"
      rotaBase="/tipos-produto"
      endpointBase="/tipos-produto"
      queryKeyBase="tipo-produto"
      labelCampoNome="Nome do Tipo de Produto"
      maxLengthNome={LIMITES_CAMPOS.TIPO_PRODUTO}
      permissaoEscrita={PermissaoEnum.TIPOS_PRODUTO_ESCRITA}
    />
  );
};

export default TipoProdutoDetalhesPage;
