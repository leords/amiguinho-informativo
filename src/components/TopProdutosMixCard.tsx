import React from 'react';
import { Package, SquaresFour } from '@phosphor-icons/react';
import type { MixSegmento, TopProduto } from '../types/dashboard';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  getSegmentColor,
} from '../utils/formatters';

interface TopProdutosMixCardProps {
  topProdutos: TopProduto[];
  mixSegmentos: MixSegmento[];
  onSelectProduto?: (produtoId: number) => void;
}

export const TopProdutosMixCard: React.FC<TopProdutosMixCardProps> = ({
  topProdutos,
  mixSegmentos,
  onSelectProduto,
}) => {
  const maxValorProd = topProdutos.length > 0 ? topProdutos[0].totalVendido : 1;

  return (
    <div className="grid-2-cols">
      {/* Top Produtos */}
      <section className="card" aria-label="Top Produtos Mais Vendidos">
        <div className="card-header">
          <div className="card-title-group">
            <div
              className="card-icon"
              style={{ background: 'var(--orange-light)', color: 'var(--orange)' }}
            >
              <Package size={20} weight="duotone" />
            </div>
            <div>
              <h2 className="card-title">Top Produtos Mais Vendidos</h2>
              <p className="card-subtitle">Toque em um produto para consultar detalhes</p>
            </div>
          </div>
        </div>

        {topProdutos.length === 0 ? (
          <div className="empty-state">Sem produtos vendidos no período.</div>
        ) : (
          <div className="data-list">
            {topProdutos.slice(0, 10).map((prod, idx) => {
              const pctWidth = maxValorProd > 0 ? (prod.totalVendido / maxValorProd) * 100 : 0;
              return (
                <button
                  key={`${prod.produtoId}-${prod.nome}`}
                  type="button"
                  onClick={() => prod.produtoId && onSelectProduto?.(prod.produtoId)}
                  className="data-list-item"
                  style={{
                    textAlign: 'left',
                    width: '100%',
                    cursor: prod.produtoId ? 'pointer' : 'default',
                  }}
                >
                  <div className="data-list-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span
                        className={`badge ${idx < 3 ? 'badge-orange' : 'badge-gray'}`}
                        style={{ flexShrink: 0 }}
                      >
                        {idx + 1}º
                      </span>
                      <span className="data-list-title">{prod.nome}</span>
                    </div>
                    <span className="data-list-value">{formatCurrency(prod.totalVendido)}</span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, pctWidth)}%`,
                        background: 'var(--orange)',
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
                    <span>Qtd: {formatNumber(prod.quantidade)} un</span>
                    {prod.produtoId > 0 && <span>ID #{prod.produtoId}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Mix de Produtos por Segmento */}
      <section className="card" aria-label="Mix de Produtos por Segmento">
        <div className="card-header">
          <div className="card-title-group">
            <div
              className="card-icon"
              style={{ background: 'var(--green-light)', color: 'var(--green)' }}
            >
              <SquaresFour size={20} weight="duotone" />
            </div>
            <div>
              <h2 className="card-title">Mix por Segmento</h2>
              <p className="card-subtitle">Participação por categoria de bebida/item</p>
            </div>
          </div>
        </div>

        {mixSegmentos.length === 0 ? (
          <div className="empty-state">Sem dados de mix por segmento.</div>
        ) : (
          <div className="data-list">
            {mixSegmentos.map((seg, idx) => {
              const color = getSegmentColor(seg.segmento, idx);
              return (
                <div key={seg.segmento} className="data-list-item">
                  <div className="data-list-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: color,
                          flexShrink: 0,
                        }}
                      />
                      <span className="data-list-title">{seg.segmento}</span>
                      <span className="badge badge-gray">{formatPercent(seg.percentual)}</span>
                    </div>
                    <span className="data-list-value">{formatCurrency(seg.total)}</span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, seg.percentual)}%`,
                        background: color,
                      }}
                    />
                  </div>

                  <div style={{ fontSize: '0.74rem', color: 'var(--gray-500)' }}>
                    {formatNumber(seg.quantidade)} unidades vendidas
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
