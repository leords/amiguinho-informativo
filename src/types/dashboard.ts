export type Setor = 'geral' | 'balcao' | 'delivery' | 'externo';
export type SetorBackend = 'balcao' | 'delivery' | 'externo';
export type DatePreset = 'hoje' | '7dias' | 'mes_atual' | 'personalizado';

export interface UsuarioLogado {
  id: number;
  nome: string;
  email?: string;
  usuario: string;
  nivelAcesso: string;
}

export interface LoginResponse {
  token: string;
  usuario: UsuarioLogado;
}

export interface UsuarioVendedor {
  id: number;
  nome: string;
  usuario: string;
  nivelAcesso: string;
}

export interface FormaPagamento {
  id: number;
  nome: string;
}

export interface PagamentoItem {
  valor: number | string;
  formaPagamento?: FormaPagamento | null;
}

export interface ProdutoResumo {
  id: number;
  nome: string;
  segmento?: string | null;
  precoCompra?: number | string | null;
}

export interface PedidoItem {
  produtoId: number;
  quantidade: number | string;
  valorUnit?: number | string;
  valorTotal?: number | string;
  produto?: ProdutoResumo | null;
}

export interface Pedido {
  id: number;
  uuid?: string;
  data: string;
  status?: string;
  total?: number | string;
  valorTotal?: number | string;
  vendedor?: string | null;
  nomeUsuario?: string | null;
  formaPagamento?: FormaPagamento | null;
  pagamentos?: PagamentoItem[];
  itens?: PedidoItem[];
  setorOrigem?: SetorBackend;
}

export interface PontoTemporal {
  data: string;
  label: string;
  totalVendas: number;
  quantidadePedidos: number;
}

export interface TopProduto {
  produtoId: number;
  nome: string;
  quantidade: number;
  totalVendido: number;
}

export interface ProdutoCatalogoItem {
  id: number;
  nome: string;
}

export interface MixSegmento {
  segmento: string;
  quantidade: number;
  total: number;
  percentual: number;
}

export interface VendaSetorResumo {
  setor: SetorBackend;
  label: string;
  totalVendas: number;
  quantidadePedidos: number;
  percentual: number;
}

export interface FormaPagamentoResumo {
  categoria: 'Dinheiro' | 'PIX' | 'Cartão' | 'Cheque' | 'Boleto' | 'Vale' | 'Outros';
  total: number;
  percentual: number;
  quantidade: number;
}

export interface VendaHorario {
  hora: string;
  horaNum: number;
  totalVendas: number;
  quantidadePedidos: number;
}

export interface SegmentoDiaMix {
  segmento: string;
  percentual: number;
  quantidade: number;
  color: string;
}

export interface VendaDiaSemana {
  diaKey: string;
  diaLabel: string;
  ordem: number;
  totalVendas: number;
  quantidadePedidos: number;
  mixSegmentos: SegmentoDiaMix[];
}

export interface RankingVendedor {
  vendedor: string;
  totalVendas: number;
  quantidadePedidos: number;
  ticketMedio: number;
  percentual: number;
}

export interface PedidosPorVendedorItem {
  vendedor: string;
  quantidade: number;
  total: number;
}

export interface MetricasDesconto {
  totalDesconto: number;
  quantidadePedidosComDesconto: number;
  percentualMedio: number;
}

export interface ItemDevolvido {
  produtoId?: number;
  nome: string;
  quantidade: number;
  totalDevolvido?: number;
}

export interface RelatorioDevolucoes {
  totalDevolvido: number;
  quantidadePedidosDevolvidos: number;
  itensDevolvidos: ItemDevolvido[];
}

export interface RelatorioProdutoIndividual {
  produtoId: number;
  nome?: string;
  quantidadeVendida: number;
  faturamentoTotal: number;
  ticketMedioProduto: number;
  detalhesBrutos?: Record<string, unknown>;
}

export interface DashboardData {
  totalVendas: number;
  totalPedidos: number;
  ticketMedio: number;
  lucroEstimado: number;
  custoEstimado: number;
  margemPercentual: number;
  descontos: MetricasDesconto;
  devolucoes: RelatorioDevolucoes | null;
  vendasPorSetor: VendaSetorResumo[];
  formasPagamento: FormaPagamentoResumo[];
  evolucaoDiaria: PontoTemporal[];
  vendasPorHorario: VendaHorario[];
  vendasPorDiaSemana: VendaDiaSemana[];
  diaCampeaoVendas: VendaDiaSemana | null;
  diaCampeaoPedidos: VendaDiaSemana | null;
  rankingVendedores: RankingVendedor[];
  pedidosPorVendedor: PedidosPorVendedorItem[];
  topProdutos: TopProduto[];
  produtosCatalogo: ProdutoCatalogoItem[];
  mixSegmentos: MixSegmento[];
  avisosParciais: string[];
}
