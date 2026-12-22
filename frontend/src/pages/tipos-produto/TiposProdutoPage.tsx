import React from 'react';
import { CadastroSimplesPage } from '../../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../../constants/textos';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const TiposProdutoPage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Tipos de Produtos"
      subtitulo="Gerenciamento das categorias e tipos de produtos"
      textoBotaoNovo="Novo Tipo de Produto"
      tituloColunaNome="Tipo de Produto"
      labelCampoNome="Nome do Tipo de Produto"
      maxLengthNome={LIMITES_CAMPOS.TIPO_PRODUTO}
      rotaBase="/tipos-produto"
      endpointBase="/tipos-produto"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_TIPOS_PRODUTO}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_TIPOS_PRODUTO}
      permissaoEscrita={PermissaoEnum.TIPOS_PRODUTO_ESCRITA}
    />
  );
};

export default TiposProdutoPage;
