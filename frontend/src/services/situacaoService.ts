import { STORAGE_KEYS } from '../constants/textos';
import { criarBuscadorListaCachePermanente } from './ufService';

const buscadorSituacoes = criarBuscadorListaCachePermanente('/situacoes', STORAGE_KEYS.CACHE_SITUACOES);

export const obterSituacoesEmCache = buscadorSituacoes.obterEmCache;
export const listarSituacoes = buscadorSituacoes.listar;
export const limparCacheSituacoes = buscadorSituacoes.limparCache;
