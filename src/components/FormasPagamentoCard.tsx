import React from 'react';
import { CreditCard } from '@phosphor-icons/react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { FormaPagamentoResumo } from '../types/dashboard';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface FormasPagamentoCardProps {
  formasPagamento: FormaPagamentoResumo[];
}

const PAYMENT_COLORS: Record<FormaPagamentoResumo['categoria'], string> = {
  PIX: '#0ca678',
  Dinheiro: '#2f9e44',
  Cartão: '#1971c2',
  Boleto: '#ff8c00',
  Cheque: '#7048e8',
  Vale: '#f59f00',
  Outros: '#868e96',
};

export const FormasPagamentoCard: React.FC<FormasPagamentoCardProps> = ({
  formasPagamento,
}) => {
  return (
    <section className="card" aria-label="Formas de Pagamento">
      <div className="card-header">
        <div className="card-title-group">
          <div
            className="card-icon"
            style={{ background: 'var(--green-light)', color: 'var(--green)' }}
          >
            <CreditCard size={20} weight="duotone" />
          </div>
          <div>
            <h2 className="card-title">Formas de Pagamento</h2>
            <p className="card-subtitle">Toque no gráfico para detalhes</p>
          </div>
        </div>
      </div>

      {formasPagamento.length === 0 ? (
        <div className="empty-state">Sem pagamentos registrados no período.</div>
      ) : (
        <>
          <div style={{ width: '100%', height: 210 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={formasPagamento}
                  dataKey="total"
                  nameKey="categoria"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {formasPagamento.map((entry) => (
                    <Cell
                      key={entry.categoria}
                      fill={PAYMENT_COLORS[entry.categoria]}
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const item = payload[0].payload as FormaPagamentoResumo;
                    return (
                      <div className="custom-tooltip">
                        <div className="custom-tooltip-title">{item.categoria}</div>
                        <div>Valor: {formatCurrency(item.total)}</div>
                        <div>Participação: {formatPercent(item.percentual)}</div>
                        <div>Lançamentos: {formatNumber(item.quantidade)}</div>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="data-list" style={{ marginTop: 8 }}>
            {formasPagamento.map((item) => (
              <div key={item.categoria} className="data-list-item">
                <div className="data-list-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: PAYMENT_COLORS[item.categoria],
                        flexShrink: 0,
                      }}
                    />
                    <span className="data-list-title">{item.categoria}</span>
                    <span className="badge badge-gray">{formatPercent(item.percentual)}</span>
                  </div>
                  <span className="data-list-value">{formatCurrency(item.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
