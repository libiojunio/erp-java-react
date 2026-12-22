import React from 'react';
import { CadastroSimplesPage } from '../../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../../constants/textos';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const UnidadesMedidaPage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Unidades de Medida"
      subtitulo="Gerenciamento das unidades de medida utilizadas no cadastro de produtos"
      textoBotaoNovo="Nova Unidade"
      tituloColunaNome="Unidade de Medida"
      labelCampoNome="Nome da Unidade de Medida"
      maxLengthNome={LIMITES_CAMPOS.UNIDADE_MEDIDA}
      rotaBase="/unidades-medida"
      endpointBase="/unidades-medida"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_UNIDADES_MEDIDA}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_UNIDADES_MEDIDA}
      permissaoEscrita={PermissaoEnum.UNIDADES_MEDIDA_ESCRITA}
    />
  );
};

export default UnidadesMedidaPage;
