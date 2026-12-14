export const CORES_SITE = {
  AZUL_DELTA: '#292B8D',
  AZUL_DELTA_ESCURO: '#1B1D68',
  AZUL_DELTA_CLARO: '#3D40AD',
  AZUL_ACENTO_SUAVE: '#EEF0FB',
  FUNDO_CLARO: '#F7F8FC',
  FUNDO_BRANCO: '#FFFFFF',
  TEXTO_PRINCIPAL: '#141738',
  TEXTO_SECUNDARIO: '#4F5573',
  TEXTO_CLARO_DESTAQUE: '#D5DCFF',
  TEXTO_CLARO_SUAVE: 'rgba(255, 255, 255, 0.84)',
  FUNDO_FAIXA_ESCURA: 'rgba(12, 14, 56, 0.26)',
  FUNDO_CARD_AZUL: 'rgba(15, 18, 68, 0.56)',
  FUNDO_ICONE_AZUL: 'rgba(255, 255, 255, 0.14)',
  BORDA_SUAVE: 'rgba(41, 43, 141, 0.14)',
  BORDA_BRANCA_SUAVE: 'rgba(255, 255, 255, 0.22)',
  BORDA_BRANCA_FORTE: 'rgba(255, 255, 255, 0.55)',
  VERDE_WHATSAPP: '#25D366',
  VERDE_DESTAQUE_CLARO: '#75F0A5',
  VERMELHO_INSTAGRAM: '#E4405F',
  VERMELHO_INSTAGRAM_HOVER: '#C92B4A',
} as const;

export const DADOS_CONTATO_DELTA = {
  nomeEmpresa: 'Delta Lubrificantes',
  slogan: 'Super troca de óleo',
  telefoneExibicao: '(31) 99746-8834',
  whatsappUrl:
    'https://wa.me/5531997468834?text=Ol%C3%A1!%20Gostaria%20de%20um%20or%C3%A7amento%20para%20troca%20de%20%C3%B3leo%20na%20Delta%20Lubrificantes.',
  instagramHandle: '@delta lubrificantes',
  instagramUrl: 'https://www.instagram.com/deltalubrificantes/',
  enderecoLinha: 'Av. Ver. Cícero Idelfonso, 65 - B. Dom Cabral - BH',
  cidadeEstado: 'Belo Horizonte - MG',
  mapsUrl:
    'https://www.google.com/maps/place/Delta+Lubrificantes+BH/@-19.925315,-43.999542,16z/data=!4m15!1m8!3m7!1s0xa696f497a1dc77:0x48d24681872818be!2sAv.+Ver.+C%C3%ADcero+Ildefonso,+65+-+Jo%C3%A3o+Pinheiro,+Belo+Horizonte+-+MG,+30530-000,+Brasil!3b1!8m2!3d-19.9253147!4d-43.9995423!16s%2Fg%2F11cnd8kjx7!3m5!1s0xa697dbe1097f81:0x9f6ece2b50cef8b0!8m2!3d-19.9253147!4d-43.9995423!16s%2Fg%2F11lvdh0_p8?hl=pt-BR&entry=ttu&g_ep=EgoyMDI2MTIwOC4wIKXMDSoASAFQAw%3D%3D',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=Delta%20Lubrificantes%20BH%2C%20Av.%20Ver.%20C%C3%ADcero%20Ildefonso%2C%2065%20-%20Belo%20Horizonte%20-%20MG&ll=-19.9253147,-43.9995423&z=17&hl=pt-BR&output=embed',
  horarioFuncionamento: [
    'Segunda a Sexta: 08:00 às 18:00',
    'Sábado: 08:00 às 13:00',
  ],
} as const;

export interface ItemMenuSite {
  idSecao: string;
  rotulo: string;
}

export const ITENS_MENU_SITE: ItemMenuSite[] = [
  { idSecao: 'inicio-site', rotulo: 'Início' },
  { idSecao: 'servicos', rotulo: 'Serviços' },
  { idSecao: 'produtos', rotulo: 'Produtos & Marcas' },
  { idSecao: 'sobre', rotulo: 'Por que a Delta' },
  { idSecao: 'galeria', rotulo: 'Galeria' },
  { idSecao: 'contato', rotulo: 'Localização & Contato' },
];

export interface ItemServicoSite {
  titulo: string;
  descricao: string;
  destaque: string;
}

export const SERVICOS_DELTA: ItemServicoSite[] = [
  {
    titulo: 'Super Troca de Óleo',
    descricao:
      'Lubrificantes sintéticos, semissintéticos e minerais com especificação exata para o motor do seu veículo.',
    destaque: 'Atendimento ágil no box',
  },
  {
    titulo: 'Filtros Automotivos',
    descricao:
      'Substituição completa de filtros de óleo, ar do motor, combustível e cabine (ar-condicionado).',
    destaque: 'Proteção total do motor',
  },
  {
    titulo: 'Condicionador de Metais',
    descricao:
      'Tratamento antifricção que reduz o desgaste na partida a frio, melhora o desempenho e prolonga a vida útil.',
    destaque: 'Linha Radnaq e Militec-1',
  },
  {
    titulo: 'Fluidos & Aditivos',
    descricao:
      'Conferência e reposição de fluido de freio DOT 4, aditivo orgânico para radiador e direção.',
    destaque: 'Segurança preventiva',
  },
  {
    titulo: 'Check-up de Níveis',
    descricao:
      'Verificação rápida dos fluidos essenciais e recomendações transparentes sem empurroterapia.',
    destaque: 'Transparência no atendimento',
  },
  {
    titulo: 'Histórico por Placa',
    descricao:
      'Registro organizado das trocas e produtos aplicados no seu carro para facilitar suas próximas revisões.',
    destaque: 'Controle completo',
  },
];

export const CATEGORIAS_PRODUTOS_DELTA = [
  'Óleos Sintéticos e Semissintéticos',
  'Condicionadores de Metais',
  'Filtros de Óleo',
  'Filtros de Ar do Motor',
  'Filtros de Combustível',
  'Filtros de Cabine (Ar-Condicionado)',
  'Aditivos de Radiador e Fluidos DOT 4',
];

export const MARCAS_PARCEIRAS_DELTA = [
  'Lubrax',
  'Mobil',
  'Motul',
  'Castrol',
  'Selenia',
  'Syntium',
  'Ipiranga',
  'Motorcraft',
  'ACDelco',
  'Mopar',
  'Original VW',
  'Radnaq',
  'Speedy',
  'Falub',
  'Motril',
];

export const DIFERENCIAIS_DELTA = [
  {
    titulo: 'Especialistas em Lubrificação',
    descricao:
      'Indicação técnica correta conforme a norma da montadora (API, ACEA, Dexos, VW, Stellantis e Ford).',
  },
  {
    titulo: 'Procedência Garantida',
    descricao:
      'Trabalhamos apenas com marcas originais e reconhecidas no mercado automotivo nacional e importado.',
  },
  {
    titulo: 'Atendimento Rápido em Dom Cabral',
    descricao:
      'Localização fácil na Av. Ver. Cícero Idelfonso, 65 para você cuidar do carro sem perder o dia.',
  },
  {
    titulo: 'Orçamento Direto no WhatsApp',
    descricao:
      'Consulte valores para o modelo do seu veículo pelo (31) 99746-8834 antes mesmo de sair de casa.',
  },
];
