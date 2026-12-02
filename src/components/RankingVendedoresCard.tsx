import React from 'react';
import { Medal, UsersThree } from '@phosphor-icons/react';
import type { PedidosPorVendedorItem, RankingVendedor } from '../types/dashboard';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface RankingVendedoresCardProps {
  rankingVendedores: RankingVendedor[];
  pedidosPorVendedor: PedidosPorVendedorItem[];
}

export const RankingVendedoresCard: React.FC<RankingVendedoresCardProps> = ({
  rankingVendedores,
  pedidosPorVendedor,
}) => {
  return (
    <div className="grid-2-cols">
      {/* Ranking de Vendedores por Faturamento */}
      <section className="card" aria-label="Ranking de Vendedores">
        <div className="card-header">
          <div className="card-title-group">
            <div
              className="card-icon"
              style={{ background: 'var(--orange-light)', color: 'var(--orange)' }}
            >
              <Medal size={20} weight="duotone" />
            </div>
            <div>
              <h2 className="card-title">Ranking de Vendedores</h2>
              <p className="card-subtitle">Faturamento e ticket médio por vendedor</p>
            </div>
          </div>
        </div>

        {rankingVendedores.length === 0 ? (
          <div className="empty-state">Sem vendedores identificados nos pedidos.</div>
        ) : (
          <div className="data-list">
            {rankingVendedores.slice(0, 10).map((item, idx) => (
              <div key={item.vendedor} className="data-list-item">
                <div className="data-list-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <span
                      className={`badge ${idx === 0 ? 'badge-orange' : 'badge-gray'}`}
                      style={{ flexShrink: 0 }}
                    >
                      #{idx + 1}
                    </span>
                    <span className="data-list-title">{item.vendedor}</span>
                  </div>
                  <span className="data-list-value">{formatCurrency(item.totalVendas)}</span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, item.percentual)}%`,
                      background: idx === 0 ? 'var(--orange)' : 'var(--blue)',
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.74rem',
                    color: 'var(--gray-500)',
                  }}
                >
                  <span>{formatNumber(item.quantidadePedidos)} pedidos</span>
                  <span>
                    Ticket: {formatCurrency(item.ticketMedio)} ({formatPercent(item.percentual)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pedidos por Vendedor / Origem */}
      <section className="card" aria-label="Pedidos por Vendedor">
        <div className="card-header">
          <div className="card-title-group">
            <div
              className="card-icon"
              style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}
            >
              <UsersThree size={20} weight="duotone" />
            </div>
            <div>
              <h2 className="card-title">Pedidos por Vendedor / Origem</h2>
              <p className="card-subtitle">Volume de pedidos registrados</p>
            </div>
          </div>
        </div>

        {pedidosPorVendedor.length === 0 ? (
          <div className="empty-state">Sem dados de pedidos por vendedor.</div>
        ) : (
          <div className="data-list">
            {pedidosPorVendedor.slice(0, 10).map((item) => (
              <div key={item.vendedor} className="data-list-item">
                <div className="data-list-row">
                  <span className="data-list-title">{item.vendedor}</span>
                  <span className="badge badge-blue">
                    {formatNumber(item.quantidade)} pedidos
                  </span>
                </div>
                {item.total > 0 && (
                  <div style={{ fontSize: '0.76rem', color: 'var(--gray-500)' }}>
                    Total: {formatCurrency(item.total)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
