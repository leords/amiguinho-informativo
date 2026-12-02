import React from 'react';
import { CalendarBlank, Funnel, Users } from '@phosphor-icons/react';
import type { DatePreset, Setor, UsuarioVendedor } from '../types/dashboard';
import { formatShortDate } from '../utils/formatters';

interface FilterBarProps {
  setor: Setor;
  onSetorChange: (setor: Setor) => void;
  preset: DatePreset;
  onPresetChange: (preset: DatePreset) => void;
  dataInicio: string;
  dataFim: string;
  onDateRangeChange: (inicio: string, fim: string) => void;
  vendedor: string;
  onVendedorChange: (vendedor: string) => void;
  vendedores: UsuarioVendedor[];
}

const SETORES: { value: Setor; label: string }[] = [
  { value: 'geral', label: 'Geral' },
  { value: 'balcao', label: 'Balcão' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'externo', label: 'Externo' },
];

const PRESETS: { value: DatePreset; label: string }[] = [
  { value: 'hoje', label: 'Hoje' },
  { value: '7dias', label: '7 dias' },
  { value: 'mes_atual', label: 'Mês atual' },
  { value: 'personalizado', label: 'Personalizado' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  setor,
  onSetorChange,
  preset,
  onPresetChange,
  dataInicio,
  dataFim,
  onDateRangeChange,
  vendedor,
  onVendedorChange,
  vendedores,
}) => {
  const periodoResumo =
    dataInicio === dataFim
      ? formatShortDate(dataInicio)
      : `${formatShortDate(dataInicio)} – ${formatShortDate(dataFim)}`;

  return (
    <section className="filter-panel" aria-label="Filtros do dashboard">
      <div className="filter-header-row">
        <span
          style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 700,
            color: 'var(--gray-500)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          Visão & Período
        </span>
        <span className="filter-summary-pill">
          <CalendarBlank size={14} weight="duotone" style={{ color: 'var(--orange)' }} />
          {periodoResumo}
        </span>
      </div>

      {/* Setores segmented control */}
      <div className="segmented-control" role="tablist" aria-label="Setor de vendas">
        {SETORES.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={setor === item.value}
            className={`segment-btn ${setor === item.value ? 'active' : ''}`}
            onClick={() => onSetorChange(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Date shortcuts */}
      <div className="chip-scroll" role="group" aria-label="Atalhos de período">
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.76rem',
            fontWeight: 700,
            color: 'var(--gray-500)',
            marginRight: 2,
            flexShrink: 0,
          }}
        >
          <CalendarBlank size={16} weight="duotone" />
          Período:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            className={`chip-btn ${preset === p.value ? 'active' : ''}`}
            onClick={() => onPresetChange(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom Date Inputs */}
      {preset === 'personalizado' && (
        <div className="date-inputs-grid">
          <div className="field-group">
            <label htmlFor="filtro-data-inicio" className="field-label">
              Data Início
            </label>
            <input
              id="filtro-data-inicio"
              type="date"
              className="input-control"
              value={dataInicio}
              max={dataFim}
              onChange={(e) => onDateRangeChange(e.target.value, dataFim)}
            />
          </div>
          <div className="field-group">
            <label htmlFor="filtro-data-fim" className="field-label">
              Data Fim
            </label>
            <input
              id="filtro-data-fim"
              type="date"
              className="input-control"
              value={dataFim}
              min={dataInicio}
              onChange={(e) => onDateRangeChange(dataInicio, e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Vendedor filter when setor === 'externo' */}
      {setor === 'externo' && (
        <div className="field-group">
          <label
            htmlFor="filtro-vendedor"
            className="field-label"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Users size={15} weight="duotone" style={{ color: 'var(--orange)' }} />
            Vendedor Externo
          </label>
          <div style={{ position: 'relative' }}>
            <Funnel
              size={16}
              weight="bold"
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--gray-500)',
                pointerEvents: 'none',
              }}
            />
            <select
              id="filtro-vendedor"
              className="select-control"
              style={{ paddingLeft: 36 }}
              value={vendedor}
              onChange={(e) => onVendedorChange(e.target.value)}
            >
              <option value="todos">Todos os vendedores</option>
              {vendedores.map((v) => (
                <option key={v.id} value={v.nome}>
                  {v.nome} ({v.nivelAcesso})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </section>
  );
};
