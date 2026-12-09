import React from 'react';
import { CadastroSimplesPage } from '../components/common/CadastroSimplesPage';
import { STORAGE_KEYS } from '../constants/textos';
import { LIMITES_CAMPOS } from '../utils/mascaras';

export const TiposPecaPage: React.FC = () => {
  return (
    <CadastroSimplesPage
      titulo="Cadastro de Tipos de Peças"
      subtitulo="Gerenciamento das categorias e tipos de peças e produtos"
      textoBotaoNovo="Novo Tipo de Peça"
      tituloColunaNome="Tipo de Peça"
      labelCampoNome="Nome do Tipo de Peça"
      maxLengthNome={LIMITES_CAMPOS.TIPO_PECA}
      rotaBase="/tipos-peca"
      endpointBase="/tipos-peca"
      storageKeyEstado={STORAGE_KEYS.ESTADO_TELA_TIPOS_PECA}
      storageKeyPaginacao={STORAGE_KEYS.PAGINACAO_TIPOS_PECA}
    />
  );
};

export default TiposPecaPage;
