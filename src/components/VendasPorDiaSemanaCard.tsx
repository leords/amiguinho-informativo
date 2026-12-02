import React from 'react';
import { CalendarCheck, Crown, ShoppingCart } from '@phosphor-icons/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { VendaDiaSemana } from '../types/dashboard';
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
} from '../utils/formatters';

interface VendasPorDiaSemanaCardProps {
  data: VendaDiaSemana[];
  diaCampeaoVendas: VendaDiaSemana | null;
  diaCampeaoPedidos: VendaDiaSemana | null;
}

export const VendasPorDiaSemanaCard: React.FC<VendasPorDiaSemanaCardProps> = ({
  data,
  diaCampeaoVendas,
  diaCampeaoPedidos,
}) => {
  const hasAny = data.some((d) => d.totalVendas > 0 || d.quantidadePedidos > 0);

  return (
    <section className="card" aria-label="Vendas por Dia da Semana">
      <div className="card-header" style={{ flexWrap: 'wrap' }}>
        <div className="card-title-group">
          <div
            className="card-icon"
            style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}
          >
            <CalendarCheck size={20} weight="duotone" />
          </div>
          <div>
            <h2 className="card-title">Vendas por Dia da Semana</h2>
            <p className="card-subtitle">Toque nos dias para ver o Mix por Segmento (%)</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {diaCampeaoVendas && (
            <span className="badge badge-orange">
              <Crown size={13} weight="fill" />
              Campeão Vendas: {diaCampeaoVendas.diaLabel}
            </span>
          )}
          {diaCampeaoPedidos && (
            <span className="badge badge-blue">
              <ShoppingCart size={13} weight="fill" />
              Campeão Pedidos: {diaCampeaoPedidos.diaLabel}
            </span>
          )}
        </div>
      </div>

      {!hasAny ? (
        <div className="empty-state">Sem movimentação semanal no período.</div>
      ) : (
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1971c2" stopOpacity={0.34} />
                  <stop offset="95%" stopColor="#1971c2" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eaecef" vertical={false} />
              <XAxis
                dataKey="diaLabel"
                tick={{ fontSize: 12, fill: '#495057', fontWeight: 600 }}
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
                cursor={{ stroke: '#1971c2', strokeWidth: 1.5 }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const dia = payload[0].payload as VendaDiaSemana;
                  return (
                    <div className="custom-tooltip" style={{ minWidth: 205 }}>
                      <div className="custom-tooltip-title">{dia.diaLabel}</div>
                      <div>Faturamento: {formatCurrency(dia.totalVendas)}</div>
                      <div style={{ marginBottom: 8 }}>
                        Pedidos: {formatNumber(dia.quantidadePedidos)}
                      </div>

                      {dia.mixSegmentos.length > 0 && (
                        <div>
                          <div
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: '#dee2e6',
                              marginBottom: 4,
                              textTransform: 'uppercase',
                            }}
                          >
                            Mix de Saída por Segmento
                          </div>

                          {/* Mini stacked bar */}
                          <div
                            style={{
                              display: 'flex',
                              height: 7,
                              borderRadius: 999,
                              overflow: 'hidden',
                              marginBottom: 6,
                              background: 'rgba(255,255,255,0.12)',
                            }}
                          >
                            {dia.mixSegmentos.slice(0, 6).map((seg) => (
                              <div
                                key={seg.segmento}
                                style={{
                                  width: `${seg.percentual}%`,
                                  background: seg.color,
                                }}
                              />
                            ))}
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {dia.mixSegmentos.slice(0, 5).map((seg) => (
                              <div
                                key={seg.segmento}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  fontSize: '0.72rem',
                                }}
                              >
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 5,
                                  }}
                                >
                                  <span
                                    style={{
                                      width: 7,
                                      height: 7,
                                      borderRadius: '50%',
                                      background: seg.color,
                                    }}
                                  />
                                  {seg.segmento}
                                </span>
                                <strong>{formatPercent(seg.percentual)}</strong>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="totalVendas"
                stroke="#1971c2"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#blueGrad)"
                activeDot={{ r: 5, fill: '#1971c2', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};
