import React from 'react';
import { CadastroSimplesPage } from '../../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../../constants/textos';

export const MotivosBaixaEstoquePage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Motivos de Baixa"
      subtitulo="Gerenciamento dos motivos utilizados para redução manual de estoque"
      textoBotaoNovo="Novo Motivo de Baixa"
      tituloColunaNome="Motivo de Baixa"
      labelCampoNome="Nome do Motivo de Baixa"
      maxLengthNome={120}
      rotaBase="/motivos-baixa-estoque"
      endpointBase="/motivos-baixa-estoque"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_MOTIVOS_BAIXA_ESTOQUE}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_MOTIVOS_BAIXA_ESTOQUE}
    />
  );
};

export default MotivosBaixaEstoquePage;
