import { STORAGE_KEYS } from '../constants/textos';
import { criarBuscadorListaCachePermanente } from './ufService';

const buscadorTiposPlaca = criarBuscadorListaCachePermanente('/tipos-placa', STORAGE_KEYS.CACHE_TIPOS_PLACA);

export const obterTiposPlacaEmCache = buscadorTiposPlaca.obterEmCache;
export const listarTiposPlaca = buscadorTiposPlaca.listar;
export const limparCacheTiposPlaca = buscadorTiposPlaca.limparCache;
