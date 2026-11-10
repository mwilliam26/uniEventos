export const CATEGORIAS = {
  palestra: 'Palestra',
  minicurso: 'Minicurso',
  workshop: 'Workshop',
  semana_tecnologia: 'Semana de Tecnologia',
  outro: 'Outro',
};

export const STATUS_EVENTO = {
  aberto: 'Aberto',
  encerrado: 'Encerrado',
  cancelado: 'Cancelado',
};

export const STATUS_INSCRICAO = {
  confirmada: 'Confirmada',
  cancelada: 'Cancelada',
};

/** Cor do Badge para cada status */
export const COR_STATUS = {
  aberto: 'green',
  encerrado: 'slate',
  cancelado: 'red',
  confirmada: 'green',
  cancelada: 'red',
};

/** Transforma um mapa { valor: rótulo } em opções de <select> */
export const opcoes = (mapa) => Object.entries(mapa).map(([value, label]) => ({ value, label }));
