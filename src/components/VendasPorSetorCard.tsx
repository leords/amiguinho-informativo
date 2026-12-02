import React from 'react';
import { Storefront } from '@phosphor-icons/react';
import type { SetorBackend, VendaSetorResumo } from '../types/dashboard';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface VendasPorSetorCardProps {
  vendasPorSetor: VendaSetorResumo[];
}

const SETOR_COLORS: Record<SetorBackend, string> = {
  balcao: '#ff8c00',
  delivery: '#1971c2',
  externo: '#2f9e44',
};

export const VendasPorSetorCard: React.FC<VendasPorSetorCardProps> = ({ vendasPorSetor }) => {
  return (
    <section className="card" aria-label="Vendas por Setor">
      <div className="card-header">
        <div className="card-title-group">
          <div
            className="card-icon"
            style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}
          >
            <Storefront size={20} weight="duotone" />
          </div>
          <div>
            <h2 className="card-title">Vendas por Setor</h2>
            <p className="card-subtitle">Participação de Balcão, Delivery e Externo</p>
          </div>
        </div>
      </div>

      <div className="data-list">
        {vendasPorSetor.map((item) => {
          const color = SETOR_COLORS[item.setor];
          return (
            <div key={item.setor} className="data-list-item">
              <div className="data-list-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: color,
                      flexShrink: 0,
                    }}
                  />
                  <span className="data-list-title">{item.label}</span>
                  <span className="badge badge-gray">{formatPercent(item.percentual)}</span>
                </div>
                <span className="data-list-value">{formatCurrency(item.totalVendas)}</span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(100, item.percentual)}%`,
                    background: color,
                  }}
                />
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                {formatNumber(item.quantidadePedidos)} pedidos no período
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
