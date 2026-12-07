import { STORAGE_KEYS } from '../constants/textos';
import { criarBuscadorListaCachePermanente } from './ufService';

const buscadorMarcas = criarBuscadorListaCachePermanente('/marcas', STORAGE_KEYS.CACHE_MARCAS);

export const obterMarcasEmCache = buscadorMarcas.obterEmCache;
export const listarMarcas = buscadorMarcas.listar;
