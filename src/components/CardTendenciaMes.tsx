import React, { useMemo } from 'react';
import { TrendUp } from '@phosphor-icons/react';
import { format, getDaysInMonth, parseISO, startOfMonth } from 'date-fns';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface CardTendenciaMesProps {
  dataInicio: string;
  dataFim: string;
  totalVendas: number;
}

export const CardTendenciaMes: React.FC<CardTendenciaMesProps> = ({
  dataInicio,
  dataFim,
  totalVendas,
}) => {
  const hoje = useMemo(() => new Date(), []);
  const primeiroDiaMesAtual = format(startOfMonth(hoje), 'yyyy-MM-dd');
  const hojeStr = format(hoje, 'yyyy-MM-dd');

  const isMesCorrenteEmAberto =
    dataInicio === primeiroDiaMesAtual && dataFim <= hojeStr && dataFim >= dataInicio;

  if (!isMesCorrenteEmAberto) {
    return null;
  }

  const totalDiasMes = getDaysInMonth(hoje);
  const dataFimDate = parseISO(dataFim);
  const diasDecorridos = Math.max(1, dataFimDate.getDate());
  const mediaDiaria = totalVendas / diasDecorridos;
  const projecaoFechamento = mediaDiaria * totalDiasMes;
  const progressoMesPct = Math.min(100, (diasDecorridos / totalDiasMes) * 100);

  return (
    <section
      className="card"
      style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #fff8ef 100%)',
        borderColor: 'var(--orange-mid)',
      }}
      aria-label="Projeção do mês atual"
    >
      <div className="card-header" style={{ marginBottom: 10 }}>
        <div className="card-title-group">
          <div
            className="card-icon"
            style={{ background: 'var(--orange-light)', color: 'var(--orange)' }}
          >
            <TrendUp size={20} weight="duotone" />
          </div>
          <div>
            <h2 className="card-title">Tendência & Projeção do Mês Atual</h2>
            <p className="card-subtitle">
              Baseado em {diasDecorridos} de {totalDiasMes} dias ({formatPercent(progressoMesPct, 0)} do mês)
            </p>
          </div>
        </div>
        <span className="badge badge-orange">Mês em aberto</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div className="data-list-item" style={{ background: 'var(--white)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)', fontWeight: 600 }}>
            Média Diária Atual
          </span>
          <strong className="tabular-nums" style={{ fontSize: '1.15rem', color: 'var(--gray-900)' }}>
            {formatCurrency(mediaDiaria)}
          </strong>
        </div>

        <div className="data-list-item" style={{ background: 'var(--white)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gray-500)', fontWeight: 600 }}>
            Projeção de Fechamento
          </span>
          <strong className="tabular-nums" style={{ fontSize: '1.15rem', color: 'var(--orange)' }}>
            {formatCurrency(projecaoFechamento)}
          </strong>
        </div>
      </div>

      <div className="progress-track" style={{ height: 9 }}>
        <div
          className="progress-fill"
          style={{
            width: `${progressoMesPct}%`,
            background: 'linear-gradient(90deg, var(--orange), #ffb347)',
          }}
        />
      </div>
    </section>
  );
};
