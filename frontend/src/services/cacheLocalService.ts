import { STORAGE_KEYS } from '../constants/textos';
import { limparCacheUfs } from './ufService';
import { limparCacheCidades } from './cidadeService';
import { limparCacheMarcas } from './marcaService';
import { limparCacheModelos } from './modeloService';
import { limparCacheCores } from './corService';
import { limparCacheTiposPlaca } from './tipoPlacaService';
import { limparCacheSituacoes } from './situacaoService';

export const EVENTO_CACHES_LOCAIS_LIMPOS = 'erp:caches-limpos';

/**
 * Remove todos os caches locais de listas auxiliares (localStorage e memória)
 * e notifica os componentes montados para recarregarem sob demanda ao clicar no select.
 */
export function limparTodosCachesLocais(): void {
  limparCacheUfs();
  limparCacheCidades();
  limparCacheMarcas();
  limparCacheModelos();
  limparCacheCores();
  limparCacheTiposPlaca();
  limparCacheSituacoes();

  try {
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const chave = localStorage.key(i);
      if (chave && chave.startsWith(STORAGE_KEYS.CACHE_ANOS_PREFIXO)) {
        localStorage.removeItem(chave);
      }
    }
  } catch {
    // Ignora erro de acesso ao localStorage
  }

  window.dispatchEvent(new CustomEvent(EVENTO_CACHES_LOCAIS_LIMPOS));
}
