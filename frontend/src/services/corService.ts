import { STORAGE_KEYS } from '../constants/textos';
import { criarBuscadorListaCachePermanente } from './ufService';

const buscadorCores = criarBuscadorListaCachePermanente('/cores/opcoes', STORAGE_KEYS.CACHE_CORES);

export const obterCoresEmCache = buscadorCores.obterEmCache;
export const listarCores = buscadorCores.listar;
export const limparCacheCores = buscadorCores.limparCache;
