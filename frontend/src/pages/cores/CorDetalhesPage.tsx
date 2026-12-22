import React from 'react';
import { CadastroSimplesDetalhesPage } from '../../components/common/CadastroSimplesDetalhesPage';
import { PermissaoEnum } from '../../enums/PermissaoEnum';
import { limparCacheCores } from '../../services/corService';
import { LIMITES_CAMPOS } from '../../utils/mascaras';

export const CorDetalhesPage: React.FC = () => {
  return (
    <CadastroSimplesDetalhesPage
      nomeEntidade="Cor"
      artigoDefinido="a"
      rotaBase="/cores"
      endpointBase="/cores"
      queryKeyBase="cor"
      labelCampoNome="Nome da Cor"
      maxLengthNome={LIMITES_CAMPOS.NOME_COR}
      permissaoEscrita={PermissaoEnum.CORES_ESCRITA}
      onCacheInvalidar={limparCacheCores}
    />
  );
};

export default CorDetalhesPage;
