import React from 'react';
import { CadastroSimplesPage } from '../../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../../constants/textos';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const CoresPage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Cores"
      subtitulo="Gerenciamento das cores de veículos utilizadas no sistema"
      textoBotaoNovo="Nova Cor"
      tituloColunaNome="Cor"
      labelCampoNome="Nome da Cor"
      maxLengthNome={LIMITES_CAMPOS.NOME_COR}
      rotaBase="/cores"
      endpointBase="/cores"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_CORES}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_CORES}
      permissaoEscrita={PermissaoEnum.CORES_ESCRITA}
    />
  );
};

export default CoresPage;
