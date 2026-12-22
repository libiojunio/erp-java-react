import React from 'react';
import { CadastroSimplesDetalhesPage } from '../../components/common/CadastroSimplesDetalhesPage';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { limparCacheMarcas } from '../../services/marcaService';
import { limparCacheModelos } from '../../services/modeloService';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const MarcaDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Marca"
      artigoDefinido="a"
      rotaBase="/marcas"
      endpointBase="/marcas"
      queryKeyBase="marca"
      labelCampoNome="Nome da Marca"
      maxLengthNome={LIMITES_CAMPOS.NOME_MARCA}
      permissaoEscrita={PermissaoEnum.MARCAS_ESCRITA}
      onCacheInvalidar={() => {
        limparCacheMarcas();
        limparCacheModelos();
      }}
    />
  );
};

export default MarcaDetalhesPage;
