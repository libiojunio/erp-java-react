import React from 'react';
import { CadastroSimplesPage } from '../../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../../constants/textos';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const MarcasPage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Marcas"
      subtitulo="Gerenciamento das marcas de veículos utilizadas no sistema"
      textoBotaoNovo="Nova Marca"
      tituloColunaNome="Marca"
      labelCampoNome="Nome da Marca"
      maxLengthNome={LIMITES_CAMPOS.NOME_MARCA}
      rotaBase="/marcas"
      endpointBase="/marcas"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_MARCAS}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_MARCAS}
      permissaoEscrita={PermissaoEnum.MARCAS_ESCRITA}
    />
  );
};

export default MarcasPage;
