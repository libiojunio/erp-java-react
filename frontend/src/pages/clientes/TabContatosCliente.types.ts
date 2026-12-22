import { SeveridadeAlertaEnum } from '../../enums/SeveridadeAlertaEnum';
import { DadosGeraisContato } from '../../types/cliente';

export interface TabContatosClienteProps {
  clienteId: number | string;
  podeEscrever?: boolean;
  dadosGeraisContato?: DadosGeraisContato;
  onNotificar?: (message: string, severity: SeveridadeAlertaEnum) => void;
  onTotalChange?: (total: number) => void;
  onEditandoChange?: (editando: boolean) => void;
}
