import React from 'react';
import { Clock } from '@phosphor-icons/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { VendaHorario } from '../types/dashboard';
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from '../utils/formatters';

interface VendasPorHorarioCardProps {
  data: VendaHorario[];
}

export const VendasPorHorarioCard: React.FC<VendasPorHorarioCardProps> = ({ data }) => {
  const activeHours = data.filter((h) => h.totalVendas > 0 || h.quantidadePedidos > 0);
  const peakHour =
    activeHours.length > 0
      ? activeHours.reduce((best, cur) => (cur.totalVendas > best.totalVendas ? cur : best))
      : null;

  return (
    <section className="card" aria-label="Vendas por Horário">
      <div className="card-header">
        <div className="card-title-group">
          <div
            className="card-icon"
            style={{ background: 'var(--purple-light)', color: 'var(--purple)' }}
          >
            <Clock size={20} weight="duotone" />
          </div>
          <div>
            <h2 className="card-title">Vendas por Horário (Brasília)</h2>
            <p className="card-subtitle">Distribuição de pico (00h–23h)</p>
          </div>
        </div>
        {peakHour && (
          <span className="badge badge-purple">Pico: {peakHour.hora}</span>
        )}
      </div>

      {activeHours.length === 0 ? (
        <div className="empty-state">Sem pedidos registrados por horário.</div>
      ) : (
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaecef" vertical={false} />
              <XAxis
                dataKey="hora"
                tick={{ fontSize: 10, fill: '#86898e' }}
                tickLine={false}
                axisLine={false}
                interval={2}
              />
              <YAxis
                tickFormatter={(v) => formatCompactCurrency(Number(v))}
                tick={{ fontSize: 11, fill: '#86898e' }}
                tickLine={false}
                axisLine={false}
                width={64}
              />
              <Tooltip
                cursor={{ fill: 'rgba(112, 72, 232, 0.08)' }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const item = payload[0].payload as VendaHorario;
                  return (
                    <div className="custom-tooltip">
                      <div className="custom-tooltip-title">Horário {item.hora}</div>
                      <div>Faturamento: {formatCurrency(item.totalVendas)}</div>
                      <div>Pedidos: {formatNumber(item.quantidadePedidos)}</div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="totalVendas" radius={[5, 5, 0, 0]}>
                {data.map((entry) => (
                  <Cell
                    key={entry.hora}
                    fill={
                      peakHour && entry.horaNum === peakHour.horaNum ? '#ff8c00' : '#7048e8'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};
