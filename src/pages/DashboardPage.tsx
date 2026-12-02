import React, { useCallback, useEffect, useState } from 'react';
import { format, startOfMonth, subDays } from 'date-fns';
import {
  ChartLineUp,
  Gauge,
  Package,
  UsersThree,
  WarningCircle,
} from '@phosphor-icons/react';
import { useAuth } from '../contexts/AuthContext';
import { fetchDashboardData, fetchVendedoresList } from '../services/dashboardService';
import type {
  DashboardData,
  DatePreset,
  Setor,
  UsuarioVendedor,
} from '../types/dashboard';
import { Header } from '../components/Header';
import { FilterBar } from '../components/FilterBar';
import { KpiCards } from '../components/KpiCards';
import { CardTendenciaMes } from '../components/CardTendenciaMes';
import { VendasPorSetorCard } from '../components/VendasPorSetorCard';
import { FormasPagamentoCard } from '../components/FormasPagamentoCard';
import { EvolucaoDiariaCard } from '../components/EvolucaoDiariaCard';
import { VendasPorHorarioCard } from '../components/VendasPorHorarioCard';
import { VendasPorDiaSemanaCard } from '../components/VendasPorDiaSemanaCard';
import { RankingVendedoresCard } from '../components/RankingVendedoresCard';
import { TopProdutosMixCard } from '../components/TopProdutosMixCard';
import { ConsultaProdutoCard } from '../components/ConsultaProdutoCard';

function getDatesForPreset(preset: DatePreset): { dataInicio: string; dataFim: string } {
  const hoje = new Date();
  const hojeStr = format(hoje, 'yyyy-MM-dd');

  if (preset === 'hoje') {
    return { dataInicio: hojeStr, dataFim: hojeStr };
  }
  if (preset === '7dias') {
    return {
      dataInicio: format(subDays(hoje, 6), 'yyyy-MM-dd'),
      dataFim: hojeStr,
    };
  }
  return {
    dataInicio: format(startOfMonth(hoje), 'yyyy-MM-dd'),
    dataFim: hojeStr,
  };
}

export const DashboardPage: React.FC = () => {
  const { user, token, isAuthenticated, logout } = useAuth();

  const [setor, setSetor] = useState<Setor>('geral');
  const [preset, setPreset] = useState<DatePreset>('mes_atual');
  const [dateRange, setDateRange] = useState(() => getDatesForPreset('mes_atual'));
  const [vendedor, setVendedor] = useState<string>('todos');
  const [vendedores, setVendedores] = useState<UsuarioVendedor[]>([]);

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedProdutoId, setSelectedProdutoId] = useState<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !token) return;
    fetchVendedoresList().then(setVendedores);
  }, [isAuthenticated, token]);

  const loadDashboard = useCallback(async () => {
    if (!isAuthenticated || !token) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDashboardData({
        setor,
        dataInicio: dateRange.dataInicio,
        dataFim: dateRange.dataFim,
        vendedor,
      });
      setData(result);
      setLastUpdated(new Date());
    } catch (err: unknown) {
      const anyErr = err as { message?: string };
      setError(anyErr.message || 'Erro ao carregar dados do dashboard.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token, setor, dateRange.dataInicio, dateRange.dataFim, vendedor]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleSetorChange = (novoSetor: Setor) => {
    setSetor(novoSetor);
    if (novoSetor !== 'externo') {
      setVendedor('todos');
    }
  };

  const handlePresetChange = (novoPreset: DatePreset) => {
    setPreset(novoPreset);
    if (novoPreset !== 'personalizado') {
      setDateRange(getDatesForPreset(novoPreset));
    }
  };

  const handleSelectProduto = (produtoId: number) => {
    setSelectedProdutoId(produtoId);
    const el = document.getElementById('consulta-produto');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (!isAuthenticated || !user || !token) return null;

  return (
    <div>
      <Header
        user={user}
        loading={loading}
        lastUpdated={lastUpdated}
        onRefresh={() => void loadDashboard()}
        onLogout={logout}
      />

      <main className="app-container">
        <FilterBar
          setor={setor}
          onSetorChange={handleSetorChange}
          preset={preset}
          onPresetChange={handlePresetChange}
          dataInicio={dateRange.dataInicio}
          dataFim={dateRange.dataFim}
          onDateRangeChange={(dataInicio, dataFim) => setDateRange({ dataInicio, dataFim })}
          vendedor={vendedor}
          onVendedorChange={setVendedor}
          vendedores={vendedores}
        />

        {error && (
          <div className="alert-banner alert-error" role="alert">
            <WarningCircle size={20} weight="bold" style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {data && data.avisosParciais.length > 0 && (
          <div className="alert-banner alert-warning" role="status">
            <WarningCircle size={20} weight="bold" style={{ flexShrink: 0 }} />
            <span>
              Alguns módulos retornaram erro parcial: {data.avisosParciais.join(', ')}.
            </span>
          </div>
        )}

        {data && !loading && (
          <nav className="quick-nav" aria-label="Navegação rápida entre seções">
            <a href="#secao-resumo" className="quick-nav-link">
              <Gauge size={16} weight="duotone" style={{ color: 'var(--orange)' }} />
              Resumo
            </a>
            <a href="#secao-graficos" className="quick-nav-link">
              <ChartLineUp size={16} weight="duotone" style={{ color: 'var(--blue)' }} />
              Gráficos
            </a>
            <a href="#secao-vendedores" className="quick-nav-link">
              <UsersThree size={16} weight="duotone" style={{ color: 'var(--green)' }} />
              Vendedores
            </a>
            <a href="#secao-produtos" className="quick-nav-link">
              <Package size={16} weight="duotone" style={{ color: 'var(--purple)' }} />
              Produtos
            </a>
          </nav>
        )}

        {loading && !data ? (
          <div className="dashboard-stack">
            <div className="kpi-grid">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 112 }} />
              ))}
            </div>
            <div className="skeleton" style={{ height: 280 }} />
            <div className="skeleton" style={{ height: 280 }} />
          </div>
        ) : data ? (
          <div className="dashboard-stack" style={{ opacity: loading ? 0.72 : 1, transition: 'opacity 0.2s' }}>
            {/* 1. KPIs Principais */}
            <div id="secao-resumo" className="section-heading">
              <h2 className="section-heading-title">Indicadores-Chave</h2>
            </div>
            <KpiCards data={data} setor={setor} />

            {/* 2. Card de Tendência / Projeção do Mês Atual */}
            <CardTendenciaMes
              dataInicio={dateRange.dataInicio}
              dataFim={dateRange.dataFim}
              totalVendas={data.totalVendas}
            />

            {/* 3. Vendas por Setor (Geral) & 4. Formas de Pagamento */}
            {setor === 'geral' ? (
              <div className="grid-2-cols">
                <VendasPorSetorCard vendasPorSetor={data.vendasPorSetor} />
                <FormasPagamentoCard formasPagamento={data.formasPagamento} />
              </div>
            ) : (
              <FormasPagamentoCard formasPagamento={data.formasPagamento} />
            )}

            {/* 5. Evolução de Vendas Diárias */}
            <div id="secao-graficos" className="section-heading">
              <h2 className="section-heading-title">Análises & Tendências</h2>
            </div>
            <EvolucaoDiariaCard data={data.evolucaoDiaria} />

            {/* 6. Vendas por Horário & 7. Vendas por Dia da Semana */}
            <div className="grid-2-cols">
              <VendasPorHorarioCard data={data.vendasPorHorario} />
              <VendasPorDiaSemanaCard
                data={data.vendasPorDiaSemana}
                diaCampeaoVendas={data.diaCampeaoVendas}
                diaCampeaoPedidos={data.diaCampeaoPedidos}
              />
            </div>

            {/* 8. Ranking de Vendedores & Pedidos por Vendedor */}
            <div id="secao-vendedores" className="section-heading">
              <h2 className="section-heading-title">Equipe de Vendas</h2>
            </div>
            <RankingVendedoresCard
              rankingVendedores={data.rankingVendedores}
              pedidosPorVendedor={data.pedidosPorVendedor}
            />

            {/* 9. Top Produtos & Mix de Produtos por Segmento */}
            <div id="secao-produtos" className="section-heading">
              <h2 className="section-heading-title">Produtos & Mix</h2>
            </div>
            <TopProdutosMixCard
              topProdutos={data.topProdutos}
              mixSegmentos={data.mixSegmentos}
              onSelectProduto={handleSelectProduto}
            />

            {/* 10. Consulta Individual de Relatório de Produto */}
            <ConsultaProdutoCard
              setor={setor}
              dataInicio={dateRange.dataInicio}
              dataFim={dateRange.dataFim}
              topProdutos={data.topProdutos}
              produtosCatalogo={data.produtosCatalogo}
              selectedProdutoId={selectedProdutoId}
            />
          </div>
        ) : null}
      </main>
    </div>
  );
};
