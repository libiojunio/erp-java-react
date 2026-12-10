import React from 'react';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import Grid from '@mui/material/Grid2';
import { CardSecao } from '../../components/common/CardSecao';
import {
  CampoAno,
  CampoCor,
  CampoMarcaModelo,
  CampoTexto,
  CampoTipoPlaca,
} from '../../components/form';
import { TipoPlacaEnum } from '../../enums/TipoPlacaEnum';
import { VeiculoForm } from '../../types/veiculo';
import { LIMITES_CAMPOS, mascaraPlaca } from '../../utils/mascaras';

export interface FormDadosVeiculoProps {
  formData: VeiculoForm;
  isVisualizacao: boolean;
  salvando: boolean;
  placaInformadaInvalida: boolean;
  placaAnteriorInvalida: boolean;
  nomeMarcaInicial?: string;
  nomeModeloInicial?: string;
  nomeCorInicial?: string;
  onTipoChange: (novoTipo: string) => void;
  onPlacaChange: (novaPlaca: string) => void;
  onChange: (updater: (prev: VeiculoForm) => VeiculoForm) => void;
}

export const FormDadosVeiculo: React.FC<FormDadosVeiculoProps> = ({
  formData,
  isVisualizacao,
  salvando,
  placaInformadaInvalida,
  placaAnteriorInvalida,
  nomeMarcaInicial,
  nomeModeloInicial,
  nomeCorInicial,
  onTipoChange,
  onPlacaChange,
  onChange,
}) => {
  let helperPlaca = 'Selecione o tipo da placa para digitar';
  if (formData.tipo === TipoPlacaEnum.ANTIGO) {
    helperPlaca = 'Padrão antigo: 7 caracteres (ex: ABC1234)';
  } else if (formData.tipo === TipoPlacaEnum.MERCOSUL) {
    helperPlaca = 'Padrão Mercosul: 7 caracteres (ex: ABC1D23)';
  }
  if (placaInformadaInvalida) {
    helperPlaca = `Placa inválida para o tipo ${formData.tipo}.`;
  }

  let helperPlacaAnterior: string | undefined = 'Selecione o tipo da placa para digitar';
  if (formData.tipo) {
    helperPlacaAnterior = 'Histórico na conversão Antigo → Mercosul';
  }
  if (placaAnteriorInvalida) {
    helperPlacaAnterior = 'Deve seguir o padrão ABC1234 ou ABC1D23.';
  }

  return (
    <CardSecao
      titulo="Dados do Veículo"
      icone={<DirectionsCarIcon color="primary" />}
      sx={{ mb: 3 }}
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <CampoTipoPlaca
            visualizando={isVisualizacao}
            required
            label="Tipo da Placa"
            valor={formData.tipo}
            disabled={salvando}
            exibirDescricaoNaVisualizacao
            onChange={onTipoChange}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <CampoTexto
            visualizando={isVisualizacao}
            required
            label="Placa"
            placeholder="ABC1D23"
            valor={formData.placa}
            formatador={mascaraPlaca}
            maxLength={LIMITES_CAMPOS.PLACA}
            error={placaInformadaInvalida}
            helperText={helperPlaca}
            helperTextErro={!formData.tipo}
            disabled={salvando || !formData.tipo}
            onChange={onPlacaChange}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <CampoTexto
            visualizando={isVisualizacao}
            label="Placa Anterior"
            placeholder="ABC1234"
            valor={formData.placaAnterior}
            formatador={mascaraPlaca}
            maxLength={LIMITES_CAMPOS.PLACA}
            error={placaAnteriorInvalida}
            helperText={helperPlacaAnterior}
            helperTextErro={!formData.tipo}
            disabled={salvando || !formData.tipo}
            onChange={(val) => onChange((prev) => ({ ...prev, placaAnterior: mascaraPlaca(val) }))}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <CampoMarcaModelo
            visualizando={isVisualizacao}
            labelMarca="Marca"
            labelModelo="Modelo"
            nomeMarcaInicial={nomeMarcaInicial}
            nomeModeloInicial={nomeModeloInicial}
            marcaId={formData.marcaId}
            modeloId={formData.modeloId}
            disabled={salvando}
            onChange={({ marcaId, modeloId }) => {
              onChange((prev) => ({ ...prev, marcaId, modeloId }));
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoAno
            visualizando={isVisualizacao}
            label="Ano de Fabricação"
            anoInicio={1990}
            anoFim={2026}
            valor={formData.anoFabricacao}
            disabled={salvando}
            onChange={(val) => onChange((prev) => ({ ...prev, anoFabricacao: val }))}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <CampoCor
            visualizando={isVisualizacao}
            nomeInicial={nomeCorInicial}
            valor={formData.corId}
            disabled={salvando}
            onChange={(val) => onChange((prev) => ({ ...prev, corId: val }))}
          />
        </Grid>
      </Grid>
    </CardSecao>
  );
};

export default FormDadosVeiculo;
