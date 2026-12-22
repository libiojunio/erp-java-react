import React from 'react';
import { CadastroSimplesPage } from '../../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../../constants/textos';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const MarcasProdutoPage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Marcas de Produtos"
      subtitulo="Gerenciamento das marcas dos produtos e lubrificantes"
      textoBotaoNovo="Nova Marca de Produto"
      tituloColunaNome="Marca de Produto"
      labelCampoNome="Nome da Marca de Produto"
      maxLengthNome={LIMITES_CAMPOS.MARCA_PRODUTO}
      rotaBase="/marcas-produto"
      endpointBase="/marcas-produto"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_MARCAS_PRODUTO}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_MARCAS_PRODUTO}
      permissaoEscrita={PermissaoEnum.MARCAS_PRODUTO_ESCRITA}
    />
  );
};

export default MarcasProdutoPage;
