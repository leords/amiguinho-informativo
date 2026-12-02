import React from 'react';
import {
  ArrowUUpLeft,
  CurrencyDollar,
  Percent,
  Receipt,
  ShoppingBag,
  Tag,
} from '@phosphor-icons/react';
import type { DashboardData, Setor } from '../types/dashboard';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface KpiCardsProps {
  data: DashboardData;
  setor: Setor;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ data, setor }) => {
  const showDevolucoes = setor === 'externo' && data.devolucoes !== null;

  return (
    <section
      className={`kpi-grid ${showDevolucoes ? 'has-devolucoes' : ''}`}
      aria-label="Indicadores principais"
    >
      {/* Faturamento Total */}
      <article className="kpi-card hero-kpi">
        <div className="kpi-top">
          <span className="kpi-label">Faturamento Total</span>
          <div className="kpi-icon" style={{ background: 'var(--orange-light)', color: 'var(--orange)' }}>
            <CurrencyDollar size={20} weight="duotone" />
          </div>
        </div>
        <div className="kpi-value">{formatCurrency(data.totalVendas)}</div>
        <div className="kpi-meta">
          <span className="badge badge-orange">
            {setor === 'geral' ? 'Consolidado 3 setores' : `Setor ${setor}`}
          </span>
        </div>
      </article>

      {/* Total de Pedidos */}
      <article className="kpi-card">
        <div className="kpi-top">
          <span className="kpi-label">Total de Pedidos</span>
          <div className="kpi-icon" style={{ background: 'var(--blue-light)', color: 'var(--blue)' }}>
            <ShoppingBag size={20} weight="duotone" />
          </div>
        </div>
        <div className="kpi-value">{formatNumber(data.totalPedidos)}</div>
        <div className="kpi-meta">Pedidos válidos</div>
      </article>

      {/* Ticket Médio */}
      <article className="kpi-card">
        <div className="kpi-top">
          <span className="kpi-label">Ticket Médio</span>
          <div className="kpi-icon" style={{ background: 'var(--purple-light)', color: 'var(--purple)' }}>
            <Receipt size={20} weight="duotone" />
          </div>
        </div>
        <div className="kpi-value">{formatCurrency(data.ticketMedio)}</div>
        <div className="kpi-meta">Por pedido</div>
      </article>

      {/* Lucro Estimado & Margem */}
      <article className="kpi-card">
        <div className="kpi-top">
          <span className="kpi-label">Lucro Estimado</span>
          <div className="kpi-icon" style={{ background: 'var(--green-light)', color: 'var(--green)' }}>
            <Percent size={20} weight="duotone" />
          </div>
        </div>
        <div className="kpi-value" style={{ color: 'var(--green)' }}>
          {formatCurrency(data.lucroEstimado)}
        </div>
        <div className="kpi-meta">
          <span className="badge badge-green">Margem {formatPercent(data.margemPercentual)}</span>
        </div>
      </article>

      {/* Descontos Concedidos */}
      <article className="kpi-card">
        <div className="kpi-top">
          <span className="kpi-label">Descontos</span>
          <div className="kpi-icon" style={{ background: 'var(--red-light)', color: 'var(--red)' }}>
            <Tag size={20} weight="duotone" />
          </div>
        </div>
        <div className="kpi-value">{formatCurrency(data.descontos.totalDesconto)}</div>
        <div className="kpi-meta">
          <span>{formatNumber(data.descontos.quantidadePedidosComDesconto)} pedidos</span>
          {data.descontos.percentualMedio > 0 && (
            <span className="badge badge-red">
              {formatPercent(data.descontos.percentualMedio)}
            </span>
          )}
        </div>
      </article>

      {/* Devoluções (Exclusivo Externo) */}
      {showDevolucoes && data.devolucoes && (
        <article className="kpi-card full-span-mobile">
          <div className="kpi-top">
            <span className="kpi-label">Devoluções (Externo)</span>
            <div className="kpi-icon" style={{ background: 'var(--red-light)', color: 'var(--red)' }}>
              <ArrowUUpLeft size={20} weight="duotone" />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--red)' }}>
            {formatCurrency(data.devolucoes.totalDevolvido)}
          </div>
          <div className="kpi-meta">
            <span>{formatNumber(data.devolucoes.quantidadePedidosDevolvidos)} pedidos devolvidos</span>
          </div>
        </article>
      )}
    </section>
  );
};
