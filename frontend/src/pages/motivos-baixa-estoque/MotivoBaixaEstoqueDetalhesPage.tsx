import React from 'react';
import { CadastroSimplesDetalhesPage } from '../../components/common/CadastroSimplesDetalhesPage';

export const MotivoBaixaEstoqueDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Motivo de Baixa"
      artigoDefinido="o"
      rotaBase="/motivos-baixa-estoque"
      endpointBase="/motivos-baixa-estoque"
      queryKeyBase="motivo-baixa-estoque"
      labelCampoNome="Nome do Motivo de Baixa"
      maxLengthNome={120}
    />
  );
};

export default MotivoBaixaEstoqueDetalhesPage;
