import React, { useEffect, useState } from 'react';
import { MagnifyingGlass, Package, WarningCircle } from '@phosphor-icons/react';
import { fetchRelatorioProdutoIndividual } from '../services/dashboardService';
import type { RelatorioProdutoIndividual, Setor, TopProduto } from '../types/dashboard';
import { formatCurrency, formatNumber } from '../utils/formatters';

interface ConsultaProdutoCardProps {
  setor: Setor;
  dataInicio: string;
  dataFim: string;
  topProdutos: TopProduto[];
  selectedProdutoId?: number | null;
}

export const ConsultaProdutoCard: React.FC<ConsultaProdutoCardProps> = ({
  setor,
  dataInicio,
  dataFim,
  topProdutos,
  selectedProdutoId,
}) => {
  const [produtoIdInput, setProdutoIdInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<RelatorioProdutoIndividual | null>(null);

  const runLookup = async (idToFetch: number) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetchRelatorioProdutoIndividual(setor, idToFetch, dataInicio, dataFim);
      setResultado(res);
    } catch {
      setError('Não foi possível consultar o relatório deste produto.');
      setResultado(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProdutoId && selectedProdutoId > 0) {
      setProdutoIdInput(String(selectedProdutoId));
      void runLookup(selectedProdutoId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProdutoId, setor, dataInicio, dataFim]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idNum = Number(produtoIdInput.trim());
    if (!idNum || idNum <= 0) {
      setError('Informe um ID de produto válido.');
      return;
    }
    void runLookup(idNum);
  };

  return (
    <section className="card" id="consulta-produto" aria-label="Consulta Individual de Produto">
      <div className="card-header">
        <div className="card-title-group">
          <div
            className="card-icon"
            style={{ background: 'var(--purple-light)', color: 'var(--purple)' }}
          >
            <Package size={20} weight="duotone" />
          </div>
          <div>
            <h2 className="card-title">Relatório Individual de Produto</h2>
            <p className="card-subtitle">
              Consulte saída e faturamento por ID ou selecione abaixo
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', gap: 8, alignItems: 'stretch', marginBottom: 12 }}
      >
        <input
          type="number"
          inputMode="numeric"
          className="input-control"
          placeholder="ID do produto (ex: 101)"
          value={produtoIdInput}
          onChange={(e) => setProdutoIdInput(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ flexShrink: 0 }}
        >
          <MagnifyingGlass size={18} weight="bold" />
          <span>{loading ? 'Buscando...' : 'Consultar'}</span>
        </button>
      </form>

      {topProdutos.length > 0 && (
        <div className="chip-scroll" style={{ marginBottom: 12 }}>
          {topProdutos.slice(0, 6).map((p) =>
            p.produtoId > 0 ? (
              <button
                key={p.produtoId}
                type="button"
                className={`chip-btn ${
                  Number(produtoIdInput) === p.produtoId ? 'active' : ''
                }`}
                onClick={() => {
                  setProdutoIdInput(String(p.produtoId));
                  void runLookup(p.produtoId);
                }}
              >
                #{p.produtoId} {p.nome.slice(0, 18)}
              </button>
            ) : null
          )}
        </div>
      )}

      {error && (
        <div className="alert-banner alert-error" style={{ marginBottom: 0 }}>
          <WarningCircle size={18} weight="bold" />
          <span>{error}</span>
        </div>
      )}

      {resultado && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 10,
            marginTop: 8,
          }}
        >
          <div className="data-list-item">
            <span style={{ fontSize: '0.74rem', color: 'var(--gray-500)', fontWeight: 600 }}>
              Produto
            </span>
            <strong style={{ fontSize: '0.92rem' }}>
              {resultado.nome || `Produto #${resultado.produtoId}`}
            </strong>
          </div>
          <div className="data-list-item">
            <span style={{ fontSize: '0.74rem', color: 'var(--gray-500)', fontWeight: 600 }}>
              Qtd. Vendida
            </span>
            <strong style={{ fontSize: '1rem', color: 'var(--blue)' }}>
              {formatNumber(resultado.quantidadeVendida)} un
            </strong>
          </div>
          <div className="data-list-item">
            <span style={{ fontSize: '0.74rem', color: 'var(--gray-500)', fontWeight: 600 }}>
              Faturamento
            </span>
            <strong style={{ fontSize: '1rem', color: 'var(--green)' }}>
              {formatCurrency(resultado.faturamentoTotal)}
            </strong>
          </div>
          <div className="data-list-item">
            <span style={{ fontSize: '0.74rem', color: 'var(--gray-500)', fontWeight: 600 }}>
              Preço Médio
            </span>
            <strong style={{ fontSize: '1rem' }}>
              {formatCurrency(resultado.ticketMedioProduto)}
            </strong>
          </div>
        </div>
      )}
    </section>
  );
};
