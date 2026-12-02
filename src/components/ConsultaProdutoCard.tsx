import React, { useEffect, useState } from 'react';
import { Package, WarningCircle } from '@phosphor-icons/react';
import { fetchRelatorioProdutoIndividual } from '../services/dashboardService';
import type {
  ProdutoCatalogoItem,
  RelatorioProdutoIndividual,
  Setor,
} from '../types/dashboard';
import { formatCurrency, formatNumber } from '../utils/formatters';

interface ConsultaProdutoCardProps {
  setor: Setor;
  dataInicio: string;
  dataFim: string;
  produtosCatalogo: ProdutoCatalogoItem[];
  selectedProdutoId?: number | null;
}

export const ConsultaProdutoCard: React.FC<ConsultaProdutoCardProps> = ({
  setor,
  dataInicio,
  dataFim,
  produtosCatalogo,
  selectedProdutoId,
}) => {
  const [produtoIdSelecionado, setProdutoIdSelecionado] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<RelatorioProdutoIndividual | null>(null);

  const runLookup = async (idToFetch: number) => {
    if (!idToFetch || idToFetch <= 0) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetchRelatorioProdutoIndividual(setor, idToFetch, dataInicio, dataFim);
      const nomeCatalogo = produtosCatalogo.find((p) => p.id === idToFetch)?.nome;
      setResultado({
        ...res,
        nome: res.nome || nomeCatalogo,
      });
    } catch {
      setError('Não foi possível consultar o relatório deste produto.');
      setResultado(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProdutoId && selectedProdutoId > 0) {
      setProdutoIdSelecionado(String(selectedProdutoId));
      void runLookup(selectedProdutoId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProdutoId, setor, dataInicio, dataFim]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setProdutoIdSelecionado(val);
    const idNum = Number(val);
    if (idNum > 0) {
      void runLookup(idNum);
    } else {
      setResultado(null);
      setError(null);
    }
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
              Selecione um produto na lista ({produtosCatalogo.length} disponíveis)
            </p>
          </div>
        </div>
      </div>

      <select
        className="select-control"
        style={{ marginBottom: 12 }}
        value={produtoIdSelecionado}
        onChange={handleSelectChange}
        disabled={loading || produtosCatalogo.length === 0}
        aria-label="Selecionar produto"
      >
        <option value="">
          {produtosCatalogo.length === 0
            ? 'Nenhum produto encontrado no período'
            : `Selecione um produto (${produtosCatalogo.length})`}
        </option>
        {produtosCatalogo.map((prod) => (
          <option key={prod.id} value={prod.id}>
            {prod.nome} (#{prod.id})
          </option>
        ))}
      </select>

      {loading && <div className="skeleton" style={{ height: 76, marginTop: 8 }} />}

      {error && (
        <div className="alert-banner alert-error" style={{ marginBottom: 0 }}>
          <WarningCircle size={18} weight="bold" />
          <span>{error}</span>
        </div>
      )}

      {!loading && resultado && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 10,
            marginTop: 8,
          }}
        >
          <div className="data-list-item">
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)', fontWeight: 600 }}>
              Produto
            </span>
            <strong style={{ fontSize: 'var(--text-sm)' }}>
              {resultado.nome || `Produto #${resultado.produtoId}`}
            </strong>
          </div>
          <div className="data-list-item">
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)', fontWeight: 600 }}>
              Qtd. Vendida
            </span>
            <strong className="tabular-nums" style={{ fontSize: '1rem', color: 'var(--blue)' }}>
              {formatNumber(resultado.quantidadeVendida)} un
            </strong>
          </div>
          <div className="data-list-item">
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)', fontWeight: 600 }}>
              Faturamento
            </span>
            <strong className="tabular-nums" style={{ fontSize: '1rem', color: 'var(--green)' }}>
              {formatCurrency(resultado.faturamentoTotal)}
            </strong>
          </div>
          <div className="data-list-item">
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)', fontWeight: 600 }}>
              Preço Médio
            </span>
            <strong className="tabular-nums" style={{ fontSize: '1rem' }}>
              {formatCurrency(resultado.ticketMedioProduto)}
            </strong>
          </div>
        </div>
      )}
    </section>
  );
};
