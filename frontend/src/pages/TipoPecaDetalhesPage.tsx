import React from 'react';
import { CadastroSimplesDetalhesPage } from '../components/common/CadastroSimplesDetalhesPage';
import { LIMITES_CAMPOS } from '../utils/mascaras';

export const TipoPecaDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Tipo de Peça"
      artigoDefinido="o"
      rotaBase="/tipos-peca"
      endpointBase="/tipos-peca"
      queryKeyBase="tipo-peca"
      labelCampoNome="Nome do Tipo de Peça"
      maxLengthNome={LIMITES_CAMPOS.TIPO_PECA}
    />
  );
};

export default TipoPecaDetalhesPage;
