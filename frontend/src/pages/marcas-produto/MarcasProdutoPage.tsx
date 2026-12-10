import React from 'react';
import { CadastroSimplesPage } from '../../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../../constants/textos';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const MarcasProdutoPage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Marcas de Produtos"
      subtitulo="Gerenciamento das marcas dos produtos e lubrificantes"
      textoBotaoNovo="Nova Marca de Produto"
      tituloColunaNome="Marca de Produto"
      labelCampoNome="Nome da Marca de Produto"
      maxLengthNome={LIMITES_CAMPOS.MARCA_PECA}
      rotaBase="/marcas-produto"
      endpointBase="/marcas-peca"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_MARCAS_PECA}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_MARCAS_PECA}
    />
  );
};

export default MarcasProdutoPage;
