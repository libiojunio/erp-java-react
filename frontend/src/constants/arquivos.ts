export const TAMANHO_MAXIMO_ARQUIVO_PADRAO_MB = 20;
export const TAMANHO_MAXIMO_ARQUIVO_BACKEND_MB = 50;

export const EXTENSOES_PERIGOSAS: readonly string[] = [
  'exe', 'bat', 'cmd', 'com', 'msi', 'msp', 'mst', 'scr', 'pif',
  'sh', 'bash', 'ps1', 'psm1', 'vbs', 'vbe', 'js', 'jse', 'wsf',
  'wsh', 'hta', 'cpl', 'dll', 'sys', 'drv', 'jar', 'app', 'deb',
  'rpm', 'apk', 'php', 'jsp', 'jspx', 'asp', 'aspx', 'cgi', 'pl',
  'py', 'rb', 'reg', 'inf', 'lnk',
];

export const EXTENSOES_PERMITIDAS_PADRAO: readonly string[] = [
  'pdf',
  'txt',
  'csv',
  'xls',
  'xlsx',
  'doc',
  'docx',
  'ppt',
  'pptx',
  'jpg',
  'jpeg',
  'png',
  'gif',
  'webp',
  'xml',
  'json',
  'zip',
  'rar',
  '7z',
];

export const MAPA_MIME_POR_EXTENSAO: Record<string, string | string[]> = {
  pdf: 'application/pdf',
  txt: 'text/plain',
  csv: 'text/csv',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  xml: 'application/xml',
  json: 'application/json',
  zip: ['application/zip', 'application/x-zip-compressed'],
  rar: ['application/vnd.rar', 'application/x-rar-compressed', 'application/octet-stream'],
  '7z': ['application/x-7z-compressed', 'application/octet-stream'],
  odt: 'application/vnd.oasis.opendocument.text',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
  rtf: 'application/rtf',
};
