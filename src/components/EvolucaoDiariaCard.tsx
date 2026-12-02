import React from 'react';
import { ChartLineUp } from '@phosphor-icons/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PontoTemporal } from '../types/dashboard';
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from '../utils/formatters';

interface EvolucaoDiariaCardProps {
  data: PontoTemporal[];
}

export const EvolucaoDiariaCard: React.FC<EvolucaoDiariaCardProps> = ({ data }) => {
  return (
    <section className="card" aria-label="Evolução de Vendas Diárias">
      <div className="card-header">
        <div className="card-title-group">
          <div
            className="card-icon"
            style={{ background: 'var(--orange-light)', color: 'var(--orange)' }}
          >
            <ChartLineUp size={20} weight="duotone" />
          </div>
          <div>
            <h2 className="card-title">Evolução de Vendas Diárias</h2>
            <p className="card-subtitle">Faturamento dia a dia no período</p>
          </div>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="empty-state">Sem movimentação diária no período.</div>
      ) : (
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="orangeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff8c00" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="#ff8c00" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaecef" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#86898e' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tickFormatter={(v) => formatCompactCurrency(Number(v))}
                tick={{ fontSize: 11, fill: '#86898e' }}
                tickLine={false}
                axisLine={false}
                width={64}
              />
              <Tooltip
                cursor={{ stroke: '#ff8c00', strokeWidth: 1.5 }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const point = payload[0].payload as PontoTemporal;
                  return (
                    <div className="custom-tooltip">
                      <div className="custom-tooltip-title">Dia {point.label}</div>
                      <div>Faturamento: {formatCurrency(point.totalVendas)}</div>
                      <div>Pedidos: {formatNumber(point.quantidadePedidos)}</div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="totalVendas"
                stroke="#ff8c00"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#orangeGrad)"
                activeDot={{ r: 5, fill: '#ff8c00', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};
