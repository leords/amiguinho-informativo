import { api } from './api';
import type {
  DashboardData,
  FormaPagamentoResumo,
  MetricasDesconto,
  MixSegmento,
  Pedido,
  PedidosPorVendedorItem,
  PontoTemporal,
  ProdutoCatalogoItem,
  RankingVendedor,
  RelatorioDevolucoes,
  RelatorioProdutoIndividual,
  Setor,
  SetorBackend,
  TopProduto,
  UsuarioVendedor,
  VendaDiaSemana,
  VendaHorario,
  VendaSetorResumo,
} from '../types/dashboard';
import { formatShortDate, getSegmentColor, toNumber } from '../utils/formatters';

const SETORES_BACKEND: SetorBackend[] = ['balcao', 'delivery', 'externo'];
const SETOR_LABELS: Record<SetorBackend, string> = {
  balcao: 'Balcão',
  delivery: 'Delivery',
  externo: 'Externo',
};

export interface DashboardFilters {
  setor: Setor;
  dataInicio: string;
  dataFim: string;
  vendedor?: string;
}

function unwrapObject(data: unknown): Record<string, unknown> | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const obj = data as Record<string, unknown>;
  if (obj.resultado && typeof obj.resultado === 'object' && !Array.isArray(obj.resultado)) {
    return obj.resultado as Record<string, unknown>;
  }
  if (obj.dados && typeof obj.dados === 'object' && !Array.isArray(obj.dados)) {
    return obj.dados as Record<string, unknown>;
  }
  return obj;
}

function unwrapArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    const candidateKeys = [
      'resultado',
      'dados',
      'data',
      'pedidos',
      'produtos',
      'topProdutos',
      'itens',
      'ranking',
      'dias',
      'intervalo',
      'series',
      'vendasPorDia',
      'porVendedor',
      'lista',
      'rows',
    ];
    for (const key of candidateKeys) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
    if (obj.resultado && typeof obj.resultado === 'object') {
      const nested = unwrapArray<T>(obj.resultado);
      if (nested.length > 0) return nested;
    }
    if (obj.dados && typeof obj.dados === 'object') {
      const nested = unwrapArray<T>(obj.dados);
      if (nested.length > 0) return nested;
    }
    for (const val of Object.values(obj)) {
      if (Array.isArray(val)) return val as T[];
    }
  }
  return [];
}

function getBrasiliaDateKey(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return dateStr.split('T')[0];
  }
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
    return parts;
  } catch {
    return dateStr.split('T')[0];
  }
}

function buildParams(filters: DashboardFilters, includeVendedor = true): Record<string, string> {
  const params: Record<string, string> = {
    dataInicio: filters.dataInicio,
    dataFim: filters.dataFim,
  };
  if (
    includeVendedor &&
    filters.setor === 'externo' &&
    filters.vendedor &&
    filters.vendedor !== 'todos'
  ) {
    params.vendedor = filters.vendedor;
  }
  return params;
}

function isPedidoValido(pedido: Pedido): boolean {
  const status = (pedido.status || '').trim().toLowerCase();
  return status !== 'cancelado' && status !== 'devolvido';
}

function getPedidoTotal(pedido: Pedido): number {
  return toNumber(pedido.total ?? pedido.valorTotal, 0);
}

function categorizePaymentMethod(
  nome?: string | null
): FormaPagamentoResumo['categoria'] {
  const lower = (nome || '').toLowerCase();
  if (lower.includes('dinheiro') || lower.includes('espécie') || lower.includes('especie')) {
    return 'Dinheiro';
  }
  if (lower.includes('pix')) {
    return 'PIX';
  }
  if (
    lower.includes('cartão') ||
    lower.includes('cartao') ||
    lower.includes('crédito') ||
    lower.includes('credito') ||
    lower.includes('débito') ||
    lower.includes('debito')
  ) {
    return 'Cartão';
  }
  if (lower.includes('cheque')) {
    return 'Cheque';
  }
  if (lower.includes('boleto')) {
    return 'Boleto';
  }
  if (lower.includes('vale') || lower.includes('alimentação') || lower.includes('refeição')) {
    return 'Vale';
  }
  return 'Outros';
}

function getBrasiliaHour(dateStr: string): number | null {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return null;

  try {
    const hourStr = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      hour12: false,
    }).format(date);
    const parsed = parseInt(hourStr, 10);
    return Number.isNaN(parsed) ? null : parsed % 24;
  } catch {
    return date.getHours();
  }
}

function getBrasiliaWeekday(dateStr: string): number | null {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return null;

  try {
    const weekday = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'short',
    }).format(date);
    const map: Record<string, number> = {
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
      Sun: 0,
    };
    return map[weekday] ?? date.getDay();
  } catch {
    return date.getDay();
  }
}

async function fetchTotalVendasSetor(
  setor: SetorBackend,
  params: Record<string, string>
): Promise<number> {
  const res = await api.get(`/total-vendas-periodo/${setor}`, { params });
  const data = res.data;
  if (typeof data === 'number') return data;
  if (data && typeof data === 'object') {
    const raw = data as Record<string, unknown>;
    if (typeof raw.resultado === 'number') return raw.resultado;
    const obj = unwrapObject(data) ?? raw;
    return toNumber(
      obj.totalVendas ?? obj.total ?? obj.valorTotal ?? obj.faturamento ?? obj.valor ?? obj.resultado,
      0
    );
  }
  return 0;
}

async function fetchTicketMedioSetor(
  setor: SetorBackend,
  params: Record<string, string>
): Promise<number> {
  const res = await api.get(`/ticket-medio/${setor}`, { params });
  const data = res.data;
  if (typeof data === 'number') return data;
  if (data && typeof data === 'object') {
    const raw = data as Record<string, unknown>;
    if (typeof raw.resultado === 'number') return raw.resultado;
    const obj = unwrapObject(data) ?? raw;
    return toNumber(
      obj.ticketMedio ?? obj.media ?? obj.valor ?? obj.resultado,
      0
    );
  }
  return 0;
}

async function fetchQuantidadePedidosSetor(
  setor: SetorBackend,
  params: Record<string, string>
): Promise<{ totalPedidos: number; porVendedor: PedidosPorVendedorItem[] }> {
  const res = await api.get(`/quantidade-pedidos/${setor}`, { params });
  const data = res.data;

  if (typeof data === 'number') {
    return { totalPedidos: data, porVendedor: [] };
  }

  if (Array.isArray(data)) {
    const porVendedor = data.map((item: Record<string, unknown>) => ({
      vendedor: String(item.vendedor || item.nomeUsuario || item.nome || 'Sem vendedor'),
      quantidade: toNumber(item.quantidade ?? item.totalPedidos ?? item.qtd ?? item.count, 0),
      total: toNumber(item.total ?? item.totalVendido ?? item.valorTotal, 0),
    }));
    const totalPedidos = porVendedor.reduce((acc, cur) => acc + cur.quantidade, 0);
    return { totalPedidos, porVendedor };
  }

  if (data && typeof data === 'object') {
    const raw = data as Record<string, unknown>;
    if (typeof raw.resultado === 'number') {
      return { totalPedidos: raw.resultado, porVendedor: [] };
    }
    const obj = unwrapObject(data) ?? raw;
    const arr = unwrapArray<Record<string, unknown>>(obj);
    const porVendedor = arr.map((item) => ({
      vendedor: String(item.vendedor || item.nomeUsuario || item.nome || 'Sem vendedor'),
      quantidade: toNumber(item.quantidade ?? item.totalPedidos ?? item.qtd ?? item.count, 0),
      total: toNumber(item.total ?? item.totalVendido ?? item.valorTotal, 0),
    }));
    const directTotal = toNumber(
      obj.totalPedidos ?? obj.quantidade ?? obj.qtdPedidos ?? obj.total ?? obj.count ?? obj.pedidos,
      0
    );
    const sumArr = porVendedor.reduce((acc, cur) => acc + cur.quantidade, 0);
    return { totalPedidos: directTotal || sumArr, porVendedor };
  }

  return { totalPedidos: 0, porVendedor: [] };
}

async function fetchEvolucaoSetor(
  setor: SetorBackend,
  params: Record<string, string>
): Promise<PontoTemporal[]> {
  const res = await api.get(`/intervalo-temporal/${setor}`, { params });
  const list = unwrapArray<Record<string, unknown>>(res.data);

  if (list.length > 0) {
    return list
      .map((item) => {
        const rawDate = String(item.data || item.dia || item.date || item.dataVenda || '');
        const dataStr = rawDate.split('T')[0];
        return {
          data: dataStr,
          label: formatShortDate(dataStr),
          totalVendas: toNumber(
            item.totalVendas ?? item.total ?? item.valorTotal ?? item.faturamento ?? item.valor,
            0
          ),
          quantidadePedidos: toNumber(
            item.quantidadePedidos ?? item.quantidade ?? item.qtdPedidos ?? item.pedidos ?? item.count,
            0
          ),
        };
      })
      .filter((p) => Boolean(p.data));
  }

  // Fallback for date-keyed object maps: { "2026-12-01": 1500 } or { "2026-12-01": { total, quantidade } }
  const obj = unwrapObject(res.data);
  if (obj) {
    const points: PontoTemporal[] = [];
    for (const [key, val] of Object.entries(obj)) {
      if (!/^\d{4}-\d{2}-\d{2}/.test(key)) continue;
      const dataStr = key.split('T')[0];
      if (typeof val === 'number') {
        points.push({
          data: dataStr,
          label: formatShortDate(dataStr),
          totalVendas: val,
          quantidadePedidos: 0,
        });
      } else if (val && typeof val === 'object') {
        const vObj = val as Record<string, unknown>;
        points.push({
          data: dataStr,
          label: formatShortDate(dataStr),
          totalVendas: toNumber(vObj.totalVendas ?? vObj.total ?? vObj.valorTotal ?? vObj.valor, 0),
          quantidadePedidos: toNumber(
            vObj.quantidadePedidos ?? vObj.quantidade ?? vObj.pedidos,
            0
          ),
        });
      }
    }
    return points;
  }

  return [];
}

async function fetchTopProdutosSetor(
  setor: SetorBackend,
  params: Record<string, string>
): Promise<TopProduto[]> {
  const res = await api.get(`/top-produtos/${setor}`, { params });
  const list = unwrapArray<Record<string, unknown>>(res.data);
  return list.map((item) => {
    const nestedProd =
      item.produto && typeof item.produto === 'object'
        ? (item.produto as Record<string, unknown>)
        : null;
    const nome = String(
      item.nome ||
        item.nomeProduto ||
        item.descricao ||
        nestedProd?.nome ||
        (typeof item.produto === 'string' ? item.produto : '') ||
        'Produto'
    );
    const produtoId = toNumber(item.produtoId ?? item.id ?? nestedProd?.id, 0);
    return {
      produtoId,
      nome,
      quantidade: toNumber(item.quantidade ?? item.qtd ?? item.qtdVendida ?? item.totalQuantidade, 0),
      totalVendido: toNumber(
        item.totalVendido ?? item.total ?? item.valorTotal ?? item.faturamento ?? item.totalVendas,
        0
      ),
    };
  });
}

async function fetchMixProdutosSetor(
  setor: SetorBackend,
  params: Record<string, string>
): Promise<MixSegmento[]> {
  const res = await api.get(`/relatorio-mix-produtos/${setor}`, { params });
  const list = unwrapArray<Record<string, unknown>>(res.data);
  return list.map((item) => ({
    segmento: String(item.segmento || 'OUTROS').toUpperCase(),
    quantidade: toNumber(item.quantidade ?? item.qtd, 0),
    total: toNumber(item.total ?? item.totalVendido, 0),
    percentual: toNumber(item.percentual, 0),
  }));
}

async function fetchPedidosSetor(
  setor: SetorBackend,
  params: Record<string, string>
): Promise<Pedido[]> {
  const res = await api.get('/buscar-pedidos', {
    params: { ...params, setor },
  });
  const list = unwrapArray<Pedido>(res.data);
  return list.map((p) => ({ ...p, setorOrigem: setor }));
}

async function fetchDescontosMetricas(filters: DashboardFilters): Promise<MetricasDesconto> {
  const params: Record<string, string> = {
    dataInicio: filters.dataInicio,
    dataFim: filters.dataFim,
  };
  if (filters.setor !== 'geral') {
    params.setor = filters.setor;
  }
  if (filters.setor === 'externo' && filters.vendedor && filters.vendedor !== 'todos') {
    params.vendedor = filters.vendedor;
  }

  let data: Record<string, unknown> = {};
  try {
    const res = await api.get('/descontos/metricas', { params });
    data = (res.data?.resultado ?? res.data ?? {}) as Record<string, unknown>;
  } catch {
    const res = await api.get('/desconto/metricas', { params });
    data = (res.data?.resultado ?? res.data ?? {}) as Record<string, unknown>;
  }

  return {
    totalDesconto: toNumber(data.totalDesconto ?? data.total, 0),
    quantidadePedidosComDesconto: toNumber(
      data.quantidadePedidosComDesconto ?? data.quantidade,
      0
    ),
    percentualMedio: toNumber(data.percentualMedio, 0),
  };
}

async function fetchDevolucoesExterno(
  filters: DashboardFilters
): Promise<RelatorioDevolucoes | null> {
  if (filters.setor !== 'externo') return null;
  const params = {
    dataInicio: filters.dataInicio,
    dataFim: filters.dataFim,
    vendedor: filters.vendedor && filters.vendedor !== 'todos' ? filters.vendedor : 'todos',
  };
  const res = await api.get('/pedidos/externo/relatorio-devolucoes', { params });
  const raw = (res.data?.resultado ?? res.data ?? {}) as Record<string, unknown>;
  const itensRaw = unwrapArray<Record<string, unknown>>(raw.itensDevolvidos);

  return {
    totalDevolvido: toNumber(raw.totalDevolvido, 0),
    quantidadePedidosDevolvidos: toNumber(raw.quantidadePedidosDevolvidos, 0),
    itensDevolvidos: itensRaw.map((i) => ({
      produtoId: toNumber(i.produtoId, 0) || undefined,
      nome: String(i.nome || i.produto || 'Item'),
      quantidade: toNumber(i.quantidade, 0),
      totalDevolvido: toNumber(i.totalDevolvido ?? i.total, 0),
    })),
  };
}

export async function fetchVendedoresList(): Promise<UsuarioVendedor[]> {
  try {
    const res = await api.get('/listar-usuario');
    const list = unwrapArray<UsuarioVendedor>(res.data);
    const allowed = new Set(['EXTERNO', 'VENDAS', 'ADMIN']);
    return list.filter((u) => allowed.has((u.nivelAcesso || '').toUpperCase()));
  } catch {
    return [];
  }
}

export async function fetchRelatorioProdutoIndividual(
  setor: Setor,
  produtoId: number,
  dataInicio: string,
  dataFim: string
): Promise<RelatorioProdutoIndividual> {
  const targetSetores: SetorBackend[] = setor === 'geral' ? SETORES_BACKEND : [setor];
  const results = await Promise.allSettled(
    targetSetores.map((s) =>
      api.get(`/relatorio-produto/${s}/${produtoId}`, {
        params: { dataInicio, dataFim },
      })
    )
  );

  let quantidadeVendida = 0;
  let faturamentoTotal = 0;
  let nome: string | undefined;
  let detalhesBrutos: Record<string, unknown> | undefined;

  for (const r of results) {
    if (r.status === 'fulfilled') {
      const raw = (r.value.data?.resultado ?? r.value.data ?? {}) as Record<string, unknown>;
      detalhesBrutos = raw;
      nome = nome || (typeof raw.nome === 'string' ? raw.nome : undefined);
      quantidadeVendida += toNumber(
        raw.quantidadeVendida ?? raw.quantidade ?? raw.totalQuantidade,
        0
      );
      faturamentoTotal += toNumber(
        raw.faturamentoTotal ?? raw.totalVendido ?? raw.total ?? raw.faturamento,
        0
      );
    }
  }

  return {
    produtoId,
    nome,
    quantidadeVendida,
    faturamentoTotal,
    ticketMedioProduto: quantidadeVendida > 0 ? faturamentoTotal / quantidadeVendida : 0,
    detalhesBrutos,
  };
}

export async function fetchDashboardData(filters: DashboardFilters): Promise<DashboardData> {
  const targetSetores: SetorBackend[] =
    filters.setor === 'geral' ? SETORES_BACKEND : [filters.setor];
  const params = buildParams(filters, true);
  const avisosParciais: string[] = [];

  const [
    vendasResults,
    ticketResults,
    qtdResults,
    evolucaoResults,
    topProdutosResults,
    mixResults,
    pedidosResults,
    descontosResult,
    devolucoesResult,
  ] = await Promise.all([
    Promise.allSettled(targetSetores.map((s) => fetchTotalVendasSetor(s, params))),
    Promise.allSettled(targetSetores.map((s) => fetchTicketMedioSetor(s, params))),
    Promise.allSettled(targetSetores.map((s) => fetchQuantidadePedidosSetor(s, params))),
    Promise.allSettled(targetSetores.map((s) => fetchEvolucaoSetor(s, params))),
    Promise.allSettled(targetSetores.map((s) => fetchTopProdutosSetor(s, params))),
    Promise.allSettled(targetSetores.map((s) => fetchMixProdutosSetor(s, params))),
    Promise.allSettled(targetSetores.map((s) => fetchPedidosSetor(s, params))),
    Promise.allSettled([fetchDescontosMetricas(filters)]),
    Promise.allSettled([fetchDevolucoesExterno(filters)]),
  ]);

  // 1. Consolidate pedidos (used for analytics + fallback totals)
  const pedidosPorSetorMap = new Map<SetorBackend, { total: number; qtd: number }>();
  SETORES_BACKEND.forEach((s) => pedidosPorSetorMap.set(s, { total: 0, qtd: 0 }));

  const todosPedidosValidos: Pedido[] = [];
  pedidosResults.forEach((res, idx) => {
    const setor = targetSetores[idx];
    if (res.status === 'fulfilled') {
      const validos = res.value.filter(isPedidoValido);
      todosPedidosValidos.push(...validos);
      const totalSetor = validos.reduce((acc, p) => acc + getPedidoTotal(p), 0);
      pedidosPorSetorMap.set(setor, { total: totalSetor, qtd: validos.length });
    } else {
      avisosParciais.push(`Pedidos (${SETOR_LABELS[setor]})`);
    }
  });

  // 2. Total Vendas & Pedidos & Ticket Médio
  let totalVendas = 0;
  let totalPedidos = 0;

  targetSetores.forEach((setor, idx) => {
    const vRes = vendasResults[idx];
    const qRes = qtdResults[idx];
    const pFallback = pedidosPorSetorMap.get(setor) || { total: 0, qtd: 0 };

    const setorVendas =
      vRes.status === 'fulfilled' && vRes.value > 0 ? vRes.value : pFallback.total;
    const setorQtd =
      qRes.status === 'fulfilled' && qRes.value.totalPedidos > 0
        ? qRes.value.totalPedidos
        : pFallback.qtd;

    totalVendas += setorVendas;
    totalPedidos += setorQtd;

    // Update vendasPorSetor with authoritative endpoint values when available
    pedidosPorSetorMap.set(setor, {
      total: setorVendas,
      qtd: setorQtd,
    });
  });

  let ticketMedio = totalPedidos > 0 ? totalVendas / totalPedidos : 0;
  if (filters.setor !== 'geral' && ticketResults[0]?.status === 'fulfilled' && ticketResults[0].value > 0) {
    ticketMedio = ticketResults[0].value;
  }

  const vendasPorSetor: VendaSetorResumo[] = targetSetores.map((setor) => {
    const info = pedidosPorSetorMap.get(setor) || { total: 0, qtd: 0 };
    return {
      setor,
      label: SETOR_LABELS[setor],
      totalVendas: info.total,
      quantidadePedidos: info.qtd,
      percentual: totalVendas > 0 ? (info.total / totalVendas) * 100 : 0,
    };
  });

  // 3. Pedidos por Vendedor (from /quantidade-pedidos)
  const vendedorMap = new Map<string, PedidosPorVendedorItem>();
  qtdResults.forEach((res) => {
    if (res.status === 'fulfilled') {
      res.value.porVendedor.forEach((item) => {
        const key = item.vendedor || 'Sem vendedor';
        const existing = vendedorMap.get(key) || { vendedor: key, quantidade: 0, total: 0 };
        existing.quantidade += item.quantidade;
        existing.total += item.total;
        vendedorMap.set(key, existing);
      });
    }
  });
  const pedidosPorVendedor = Array.from(vendedorMap.values()).sort(
    (a, b) => b.quantidade - a.quantidade
  );

  // 4. Evolução Diária (com fallback automático a partir de /buscar-pedidos)
  const evolucaoMap = new Map<string, PontoTemporal>();
  evolucaoResults.forEach((res) => {
    if (res.status === 'fulfilled') {
      res.value.forEach((p) => {
        if (!p.data) return;
        const existing = evolucaoMap.get(p.data) || {
          data: p.data,
          label: formatShortDate(p.data),
          totalVendas: 0,
          quantidadePedidos: 0,
        };
        existing.totalVendas += p.totalVendas;
        existing.quantidadePedidos += p.quantidadePedidos;
        evolucaoMap.set(p.data, existing);
      });
    }
  });
  if (evolucaoMap.size === 0 && todosPedidosValidos.length > 0) {
    todosPedidosValidos.forEach((p) => {
      const dateKey = getBrasiliaDateKey(p.data);
      if (!dateKey) return;
      const existing = evolucaoMap.get(dateKey) || {
        data: dateKey,
        label: formatShortDate(dateKey),
        totalVendas: 0,
        quantidadePedidos: 0,
      };
      existing.totalVendas += getPedidoTotal(p);
      existing.quantidadePedidos += 1;
      evolucaoMap.set(dateKey, existing);
    });
  }
  const evolucaoDiaria = Array.from(evolucaoMap.values()).sort((a, b) =>
    a.data.localeCompare(b.data)
  );

  // 5. Top Produtos (com fallback automático a partir dos itens de /buscar-pedidos)
  const topProdMap = new Map<string, TopProduto>();
  topProdutosResults.forEach((res) => {
    if (res.status === 'fulfilled') {
      res.value.forEach((p) => {
        const key = p.produtoId ? `id:${p.produtoId}` : `name:${p.nome}`;
        const existing = topProdMap.get(key) || {
          produtoId: p.produtoId,
          nome: p.nome,
          quantidade: 0,
          totalVendido: 0,
        };
        existing.quantidade += p.quantidade;
        existing.totalVendido += p.totalVendido;
        topProdMap.set(key, existing);
      });
    }
  });
  if (topProdMap.size === 0 && todosPedidosValidos.length > 0) {
    todosPedidosValidos.forEach((p) => {
      if (!Array.isArray(p.itens)) return;
      p.itens.forEach((item) => {
        const prodId = toNumber(item.produtoId ?? item.produto?.id, 0);
        const prodNome = item.produto?.nome || `Produto #${prodId || '?'}`;
        const key = prodId ? `id:${prodId}` : `name:${prodNome}`;
        const qtd = toNumber(item.quantidade, 0);
        const totalItem =
          toNumber(item.valorTotal, 0) || qtd * toNumber(item.valorUnit, 0);
        const existing = topProdMap.get(key) || {
          produtoId: prodId,
          nome: prodNome,
          quantidade: 0,
          totalVendido: 0,
        };
        existing.quantidade += qtd;
        existing.totalVendido += totalItem;
        topProdMap.set(key, existing);
      });
    });
  }
  const topProdutos = Array.from(topProdMap.values())
    .sort((a, b) => b.totalVendido - a.totalVendido)
    .slice(0, 15);

  // Catálogo completo de produtos vendidos no período (para dropdown por nome)
  const catalogoMap = new Map<number, string>();
  topProdMap.forEach((p) => {
    if (p.produtoId > 0 && p.nome) {
      catalogoMap.set(p.produtoId, p.nome);
    }
  });
  todosPedidosValidos.forEach((p) => {
    if (!Array.isArray(p.itens)) return;
    p.itens.forEach((item) => {
      const id = toNumber(item.produtoId ?? item.produto?.id, 0);
      const nome = item.produto?.nome?.trim();
      if (id > 0 && nome && !catalogoMap.has(id)) {
        catalogoMap.set(id, nome);
      }
    });
  });
  const produtosCatalogo: ProdutoCatalogoItem[] = Array.from(catalogoMap.entries())
    .map(([id, nome]) => ({ id, nome }))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  // 6. Mix de Produtos por Segmento
  const mixMap = new Map<string, { quantidade: number; total: number }>();
  mixResults.forEach((res) => {
    if (res.status === 'fulfilled') {
      res.value.forEach((m) => {
        const key = m.segmento || 'OUTROS';
        const existing = mixMap.get(key) || { quantidade: 0, total: 0 };
        existing.quantidade += m.quantidade;
        existing.total += m.total;
        mixMap.set(key, existing);
      });
    }
  });
  const mixTotalValor = Array.from(mixMap.values()).reduce((acc, m) => acc + m.total, 0);
  const mixSegmentos: MixSegmento[] = Array.from(mixMap.entries())
    .map(([segmento, info]) => ({
      segmento,
      quantidade: info.quantidade,
      total: info.total,
      percentual: mixTotalValor > 0 ? (info.total / mixTotalValor) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  // 7. Analytics from `todosPedidosValidos`
  // 7a. Formas de Pagamento
  const pagCategories: FormaPagamentoResumo['categoria'][] = [
    'Dinheiro',
    'PIX',
    'Cartão',
    'Cheque',
    'Boleto',
    'Vale',
    'Outros',
  ];
  const pagMap = new Map<FormaPagamentoResumo['categoria'], { total: number; quantidade: number }>();
  pagCategories.forEach((c) => pagMap.set(c, { total: 0, quantidade: 0 }));

  // 7b. Vendas por Horário (00h-23h)
  const horasArr: VendaHorario[] = Array.from({ length: 24 }, (_, h) => ({
    hora: `${String(h).padStart(2, '0')}h`,
    horaNum: h,
    totalVendas: 0,
    quantidadePedidos: 0,
  }));

  // 7c. Vendas por Dia da Semana + Mix por Segmento
  const diasConfig = [
    { key: 'seg', label: 'Seg', weekday: 1, ordem: 1 },
    { key: 'ter', label: 'Ter', weekday: 2, ordem: 2 },
    { key: 'qua', label: 'Qua', weekday: 3, ordem: 3 },
    { key: 'qui', label: 'Qui', weekday: 4, ordem: 4 },
    { key: 'sex', label: 'Sex', weekday: 5, ordem: 5 },
    { key: 'sab', label: 'Sáb', weekday: 6, ordem: 6 },
    { key: 'dom', label: 'Dom', weekday: 0, ordem: 7 },
  ];
  const diaMap = new Map<
    number,
    {
      totalVendas: number;
      quantidadePedidos: number;
      segmentosQtd: Map<string, number>;
    }
  >();
  diasConfig.forEach((d) =>
    diaMap.set(d.weekday, {
      totalVendas: 0,
      quantidadePedidos: 0,
      segmentosQtd: new Map(),
    })
  );

  // 7d. Lucro / Custo & Ranking Vendedores
  let receitaItensComCusto = 0;
  let custoTotalEstimado = 0;
  let lucroTotalEstimado = 0;

  const rankingVendMap = new Map<string, { totalVendas: number; quantidadePedidos: number }>();

  for (const pedido of todosPedidosValidos) {
    const valorPedido = getPedidoTotal(pedido);

    // Pagamentos
    if (Array.isArray(pedido.pagamentos) && pedido.pagamentos.length > 0) {
      for (const pag of pedido.pagamentos) {
        const cat = categorizePaymentMethod(pag.formaPagamento?.nome);
        const entry = pagMap.get(cat)!;
        entry.total += toNumber(pag.valor, 0);
        entry.quantidade += 1;
      }
    } else if (pedido.formaPagamento?.nome) {
      const cat = categorizePaymentMethod(pedido.formaPagamento.nome);
      const entry = pagMap.get(cat)!;
      entry.total += valorPedido;
      entry.quantidade += 1;
    } else if (valorPedido > 0) {
      const entry = pagMap.get('Outros')!;
      entry.total += valorPedido;
      entry.quantidade += 1;
    }

    // Horário Brasília
    const hour = getBrasiliaHour(pedido.data);
    if (hour !== null && horasArr[hour]) {
      horasArr[hour].totalVendas += valorPedido;
      horasArr[hour].quantidadePedidos += 1;
    }

    // Dia da Semana
    const weekday = getBrasiliaWeekday(pedido.data);
    const diaInfo = weekday !== null ? diaMap.get(weekday) : undefined;
    if (diaInfo) {
      diaInfo.totalVendas += valorPedido;
      diaInfo.quantidadePedidos += 1;
    }

    // Itens: Lucro e Mix por dia
    if (Array.isArray(pedido.itens)) {
      for (const item of pedido.itens) {
        const qtd = toNumber(item.quantidade, 0);
        const unit =
          toNumber(item.valorUnit, 0) ||
          (qtd > 0 ? toNumber(item.valorTotal, 0) / qtd : 0);
        const custoUnit = toNumber(item.produto?.precoCompra, 0);

        if (custoUnit > 0 && qtd > 0 && unit > 0) {
          receitaItensComCusto += unit * qtd;
          custoTotalEstimado += custoUnit * qtd;
          lucroTotalEstimado += (unit - custoUnit) * qtd;
        }

        if (diaInfo && qtd > 0) {
          const seg = (item.produto?.segmento || 'OUTROS').trim().toUpperCase();
          diaInfo.segmentosQtd.set(seg, (diaInfo.segmentosQtd.get(seg) || 0) + qtd);
        }
      }
    }

    // Vendedor ranking (prioritize vendedor field, fallback nomeUsuario)
    const vendNome = (pedido.vendedor || pedido.nomeUsuario || '').trim();
    if (vendNome) {
      const existing = rankingVendMap.get(vendNome) || {
        totalVendas: 0,
        quantidadePedidos: 0,
      };
      existing.totalVendas += valorPedido;
      existing.quantidadePedidos += 1;
      rankingVendMap.set(vendNome, existing);
    }
  }

  const totalPagamentos = Array.from(pagMap.values()).reduce((acc, p) => acc + p.total, 0);
  const formasPagamento: FormaPagamentoResumo[] = Array.from(pagMap.entries())
    .filter(([, info]) => info.total > 0 || info.quantidade > 0)
    .map(([categoria, info]) => ({
      categoria,
      total: info.total,
      quantidade: info.quantidade,
      percentual: totalPagamentos > 0 ? (info.total / totalPagamentos) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  // Filter hours to active range or keep all 24h
  const vendasPorHorario = horasArr;

  // Build weekday array (Seg-Sáb + Dom if Dom has movement)
  const vendasPorDiaSemana: VendaDiaSemana[] = diasConfig
    .filter((d) => {
      if (d.weekday !== 0) return true;
      const domInfo = diaMap.get(0);
      return Boolean(domInfo && (domInfo.totalVendas > 0 || domInfo.quantidadePedidos > 0));
    })
    .map((d) => {
      const info = diaMap.get(d.weekday)!;
      const totalSegQtd = Array.from(info.segmentosQtd.values()).reduce((a, b) => a + b, 0);
      const mixSegmentos = Array.from(info.segmentosQtd.entries())
        .map(([segmento, quantidade], idx) => ({
          segmento,
          quantidade,
          percentual: totalSegQtd > 0 ? (quantidade / totalSegQtd) * 100 : 0,
          color: getSegmentColor(segmento, idx),
        }))
        .sort((a, b) => b.percentual - a.percentual);

      return {
        diaKey: d.key,
        diaLabel: d.label,
        ordem: d.ordem,
        totalVendas: info.totalVendas,
        quantidadePedidos: info.quantidadePedidos,
        mixSegmentos,
      };
    });

  const diasComMovimento = vendasPorDiaSemana.filter((d) => d.quantidadePedidos > 0);
  const diaCampeaoVendas =
    diasComMovimento.length > 0
      ? diasComMovimento.reduce((best, cur) =>
          cur.totalVendas > best.totalVendas ? cur : best
        )
      : null;
  const diaCampeaoPedidos =
    diasComMovimento.length > 0
      ? diasComMovimento.reduce((best, cur) =>
          cur.quantidadePedidos > best.quantidadePedidos ? cur : best
        )
      : null;

  const margemPercentual =
    receitaItensComCusto > 0 ? (lucroTotalEstimado / receitaItensComCusto) * 100 : 0;

  const totalRankingVendas = Array.from(rankingVendMap.values()).reduce(
    (acc, v) => acc + v.totalVendas,
    0
  );
  const rankingVendedores: RankingVendedor[] = Array.from(rankingVendMap.entries())
    .map(([vendedor, info]) => ({
      vendedor,
      totalVendas: info.totalVendas,
      quantidadePedidos: info.quantidadePedidos,
      ticketMedio: info.quantidadePedidos > 0 ? info.totalVendas / info.quantidadePedidos : 0,
      percentual: totalRankingVendas > 0 ? (info.totalVendas / totalRankingVendas) * 100 : 0,
    }))
    .sort((a, b) => b.totalVendas - a.totalVendas);

  const descontos: MetricasDesconto =
    descontosResult[0]?.status === 'fulfilled'
      ? descontosResult[0].value
      : { totalDesconto: 0, quantidadePedidosComDesconto: 0, percentualMedio: 0 };

  const devolucoes: RelatorioDevolucoes | null =
    devolucoesResult[0]?.status === 'fulfilled' ? devolucoesResult[0].value : null;

  return {
    totalVendas,
    totalPedidos,
    ticketMedio,
    lucroEstimado: lucroTotalEstimado,
    custoEstimado: custoTotalEstimado,
    margemPercentual,
    descontos,
    devolucoes,
    vendasPorSetor,
    formasPagamento,
    evolucaoDiaria,
    vendasPorHorario,
    vendasPorDiaSemana,
    diaCampeaoVendas,
    diaCampeaoPedidos,
    rankingVendedores,
    pedidosPorVendedor,
    topProdutos,
    produtosCatalogo,
    mixSegmentos,
    avisosParciais,
  };
}
