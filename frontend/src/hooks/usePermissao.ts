import { useAuth } from '../context/AuthContext';
import { PermissaoEnum } from '../enums/PermissaoEnum';

export function usePermissao(
  permissaoLeitura: PermissaoEnum,
  permissaoEscrita?: PermissaoEnum,
) {
  const { temPermissao, ehAdmin } = useAuth();
  const podeEscrever = permissaoEscrita ? temPermissao(permissaoEscrita) : false;
  const podeLer = temPermissao(permissaoLeitura) || podeEscrever;

  return {
    podeLer,
    podeEscrever,
    ehAdmin,
  };
}
