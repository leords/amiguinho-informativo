import React, { useEffect, useMemo, useState } from 'react';
import { MagnifyingGlass, Package, WarningCircle } from '@phosphor-icons/react';
import { fetchRelatorioProdutoIndividual } from '../services/dashboardService';
import type {
  ProdutoCatalogoItem,
  RelatorioProdutoIndividual,
  Setor,
  TopProduto,
} from '../types/dashboard';
import { formatCurrency, formatNumber } from '../utils/formatters';

interface ConsultaProdutoCardProps {
  setor: Setor;
  dataInicio: string;
  dataFim: string;
  topProdutos: TopProduto[];
  produtosCatalogo: ProdutoCatalogoItem[];
  selectedProdutoId?: number | null;
}

export const ConsultaProdutoCard: React.FC<ConsultaProdutoCardProps> = ({
  setor,
  dataInicio,
  dataFim,
  topProdutos,
  produtosCatalogo,
  selectedProdutoId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [produtoIdSelecionado, setProdutoIdSelecionado] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<RelatorioProdutoIndividual | null>(null);

  const filteredProdutos = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return produtosCatalogo;
    return produtosCatalogo.filter(
      (p) => p.nome.toLowerCase().includes(q) || String(p.id).includes(q)
    );
  }, [produtosCatalogo, searchTerm]);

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
              Busque e selecione um produto pelo nome ({produtosCatalogo.length} disponíveis)
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
        <div style={{ position: 'relative' }}>
          <MagnifyingGlass
            size={18}
            weight="bold"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--gray-500)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="search"
            className="input-control"
            style={{ paddingLeft: 38 }}
            placeholder="Filtrar produto pelo nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Filtrar produto pelo nome"
          />
        </div>

        <select
          className="select-control"
          value={produtoIdSelecionado}
          onChange={handleSelectChange}
          disabled={loading || produtosCatalogo.length === 0}
          aria-label="Selecionar produto"
        >
          <option value="">
            {produtosCatalogo.length === 0
              ? 'Nenhum produto encontrado no período'
              : `Selecione um produto (${filteredProdutos.length})`}
          </option>
          {filteredProdutos.map((prod) => (
            <option key={prod.id} value={prod.id}>
              {prod.nome} (#{prod.id})
            </option>
          ))}
        </select>
      </div>

      {topProdutos.length > 0 && (
        <div className="chip-scroll" style={{ marginBottom: 12 }}>
          {topProdutos.slice(0, 6).map((p) =>
            p.produtoId > 0 ? (
              <button
                key={p.produtoId}
                type="button"
                className={`chip-btn ${
                  Number(produtoIdSelecionado) === p.produtoId ? 'active' : ''
                }`}
                onClick={() => {
                  setProdutoIdSelecionado(String(p.produtoId));
                  void runLookup(p.produtoId);
                }}
              >
                {p.nome.slice(0, 22)}
              </button>
            ) : null
          )}
        </div>
      )}

      {loading && (
        <div className="skeleton" style={{ height: 76, marginTop: 8 }} />
      )}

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
