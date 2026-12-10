import React from 'react';
import { CadastroSimplesDetalhesPage } from '../../components/common/CadastroSimplesDetalhesPage';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const UnidadeMedidaDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Unidade de Medida"
      artigoDefinido="a"
      rotaBase="/unidades-medida"
      endpointBase="/unidades-medida"
      queryKeyBase="unidade-medida"
      labelCampoNome="Nome da Unidade de Medida"
      maxLengthNome={LIMITES_CAMPOS.UNIDADE_MEDIDA}
    />
  );
};

export default UnidadeMedidaDetalhesPage;
