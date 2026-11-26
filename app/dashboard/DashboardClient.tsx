'use client';

import Link from 'next/link';
import {
  ScanBarcode,
  Clock,
  Car,
  Hash,
  User2,
  TrendingUp,
  Database,
  KeyRound,
  UserPlus,
  History,
  ShieldCheck,
  CheckCircle2,
  Layers,
} from 'lucide-react';

interface DashboardClientProps {
  operadorNome: string;
  operadorMatricula: string;
  isAdmin?: boolean;
  minhasPlacasHoje: number;
  minhasPlacasTotal: number;
  minhasChavesHoje: number;
  minhasChavesTotal: number;
  totalGeralPlacas: number;
  totalGeralChaves: number;
  ultimaPlaca: string | null;
  ultimoChassiPlaca: string | null;
  ultimaChavePlaca: string | null;
  ultimaChaveChassi: string | null;
  ultimaLeitura: string | null;
}

function formatTime(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function formatDate() {
  return new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export default function DashboardClient({
  operadorNome,
  operadorMatricula,
  isAdmin = false,
  minhasPlacasHoje,
  minhasPlacasTotal,
  minhasChavesHoje,
  minhasChavesTotal,
  totalGeralPlacas,
  totalGeralChaves,
  ultimaPlaca,
  ultimoChassiPlaca,
  ultimaChavePlaca,
  ultimaChaveChassi,
  ultimaLeitura,
}: DashboardClientProps) {
  const totalGeralGlobal = totalGeralPlacas + totalGeralChaves;
  const meuTotalGlobal = minhasPlacasTotal + minhasChavesTotal;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 font-sans">
      {/* Header com Operador */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm">
        <div>
          <p className="text-slate-400 text-xs font-mono capitalize">{formatDate()}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1 flex items-center gap-2">
            Dashboard Operacional
          </h1>
          <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
            Operador logado: <span className="text-white font-semibold">{operadorNome}</span>
            <span className="bg-slate-800 text-slate-300 font-mono text-xs px-2 py-0.5 rounded-lg border border-slate-700">
              Matrícula: {operadorMatricula}
            </span>
            {isAdmin ? (
              <span className="bg-red-600/20 text-red-400 text-[11px] font-bold px-2 py-0.5 rounded-full border border-red-500/30 uppercase tracking-wider">
                Administrador
              </span>
            ) : (
              <span className="bg-slate-800 text-slate-400 text-[11px] px-2 py-0.5 rounded-full border border-slate-700">
                Colaborador
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Sessão Ativa
          </span>
          {isAdmin && (
            <Link
              href="/users"
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700/80"
            >
              <UserPlus size={14} className="text-red-400" />
              Gestão de Usuários
            </Link>
          )}
        </div>
      </div>

      {/* SEÇÃO 1: MINHAS COLETAS (Controle Individual do Operador) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <User2 size={20} className="text-red-500" />
            <h2 className="text-lg font-bold text-white tracking-wide">
              Minhas Coletas · Controle Individual
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Total seu: <span className="text-emerald-400 font-bold">{meuTotalGlobal}</span> itens
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Placas Hoje */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <Car size={15} className="text-blue-400" />
                Placas Hoje
              </span>
              <span className="w-2 h-2 rounded-full bg-blue-400" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold font-mono text-blue-400 tracking-tight">
              {minhasPlacasHoje}
            </p>
            <p className="text-[11px] text-slate-500 mt-2 font-mono">Coletadas no turno de hoje</p>
          </div>

          {/* Total Placas Meu */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <TrendingUp size={15} className="text-indigo-400" />
                Meu Total Placas
              </span>
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold font-mono text-indigo-400 tracking-tight">
              {minhasPlacasTotal}
            </p>
            <p className="text-[11px] text-slate-500 mt-2 font-mono">Histórico total do operador</p>
          </div>

          {/* Chaves Hoje */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <KeyRound size={15} className="text-amber-400" />
                Chaves Hoje
              </span>
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold font-mono text-amber-400 tracking-tight">
              {minhasChavesHoje}
            </p>
            <p className="text-[11px] text-slate-500 mt-2 font-mono">Chaves bipadas hoje</p>
          </div>

          {/* Total Chaves Meu */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 rounded-3xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                <TrendingUp size={15} className="text-amber-500" />
                Meu Total Chaves
              </span>
              <span className="w-2 h-2 rounded-full bg-amber-500" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold font-mono text-amber-400 tracking-tight">
              {minhasChavesTotal}
            </p>
            <p className="text-[11px] text-slate-500 mt-2 font-mono">Histórico de chaves do operador</p>
          </div>
        </div>

        {/* Últimas Leituras do Operador */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {/* Card Última Placa */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <Car size={14} className="text-blue-400" />
                Última Placa Bipada
              </span>
            </div>
            <p className="text-xl font-bold font-mono tracking-widest text-white mt-1">
              {ultimaPlaca ?? '—'}
            </p>
            {ultimoChassiPlaca && (
              <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                VIN: {ultimoChassiPlaca}
              </p>
            )}
          </div>

          {/* Card Última Chave */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <KeyRound size={14} className="text-amber-400" />
                Última Chave Bipada
              </span>
            </div>
            <p className="text-xl font-bold font-mono tracking-widest text-amber-300 mt-1">
              {ultimaChavePlaca ?? '—'}
            </p>
            {ultimaChaveChassi && (
              <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                VIN: {ultimaChaveChassi}
              </p>
            )}
          </div>

          {/* Card Horário */}
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <Clock size={14} className="text-red-400" />
                Hora da Última Leitura
              </span>
            </div>
            <p className="text-xl font-bold font-mono text-white mt-1">
              {formatTime(ultimaLeitura)}
            </p>
            <p className="text-[11px] text-slate-500 font-mono mt-0.5">
              Horário do seu último registro
            </p>
          </div>
        </div>
      </div>

      {/* SEÇÃO 2: TOTAL GERAL NO SISTEMA */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Database size={20} className="text-purple-400" />
            <h2 className="text-base font-bold text-white tracking-wide">
              Total Geral no Sistema · Fábrica Nissan
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">Todos os operadores combinados</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4">
            <span className="text-xs text-slate-400 font-mono uppercase flex items-center gap-1.5">
              <Car size={14} className="text-blue-400" />
              Total de Placas no Sistema
            </span>
            <p className="text-2xl sm:text-3xl font-black font-mono text-white mt-1">
              {totalGeralPlacas}
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4">
            <span className="text-xs text-slate-400 font-mono uppercase flex items-center gap-1.5">
              <KeyRound size={14} className="text-amber-400" />
              Total de Chaves no Sistema
            </span>
            <p className="text-2xl sm:text-3xl font-black font-mono text-white mt-1">
              {totalGeralChaves}
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4">
            <span className="text-xs text-slate-400 font-mono uppercase flex items-center gap-1.5">
              <Layers size={14} className="text-purple-400" />
              Total Geral Consolidado
            </span>
            <p className="text-2xl sm:text-3xl font-black font-mono text-purple-400 mt-1">
              {totalGeralGlobal}
            </p>
          </div>
        </div>
      </div>

      {/* SEÇÃO 3: AÇÕES RÁPIDAS (Sem QR Code CRLV) */}
      <div>
        <h2 className="text-lg font-bold text-slate-200 mb-4 tracking-wide">
          Ações Rápidas do Sistema
        </h2>
        <div className={`grid grid-cols-1 ${isAdmin ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
          {/* Coletor de Placas */}
          <Link
            href="/collector"
            id="btn-coletor-placas"
            className="group flex items-center gap-4 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-red-600/50 rounded-3xl p-5 transition-all shadow-lg"
          >
            <div className="w-14 h-14 bg-red-600/15 group-hover:bg-red-600/25 rounded-2xl flex items-center justify-center transition-colors shrink-0">
              <ScanBarcode size={28} className="text-red-400" />
            </div>
            <div>
              <p className="font-bold text-white text-base">Bipar Placas</p>
              <p className="text-slate-400 text-xs mt-0.5">
                Contagem contínua via código de barras
              </p>
            </div>
          </Link>

          {/* Coletor de Chaves */}
          <Link
            href="/keys"
            id="btn-coletor-chaves"
            className="group flex items-center gap-4 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-600/50 rounded-3xl p-5 transition-all shadow-lg"
          >
            <div className="w-14 h-14 bg-amber-600/15 group-hover:bg-amber-600/25 rounded-2xl flex items-center justify-center transition-colors shrink-0">
              <KeyRound size={28} className="text-amber-400" />
            </div>
            <div>
              <p className="font-bold text-white text-base">Bipar Chaves</p>
              <p className="text-slate-400 text-xs mt-0.5">
                Coleta separada exclusiva de chaves
              </p>
            </div>
          </Link>

          {/* Cadastrar Usuário - Apenas para o Administrador Lucas */}
          {isAdmin && (
            <Link
              href="/users"
              id="btn-cadastrar-usuario"
              className="group flex items-center gap-4 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-600/50 rounded-3xl p-5 transition-all shadow-lg"
            >
              <div className="w-14 h-14 bg-emerald-600/15 group-hover:bg-emerald-600/25 rounded-2xl flex items-center justify-center transition-colors shrink-0">
                <UserPlus size={28} className="text-emerald-400" />
              </div>
              <div>
                <p className="font-bold text-white text-base">Gestão de Usuários</p>
                <p className="text-slate-400 text-xs mt-0.5">
                  Cadastrar, inativar ou excluir operadores
                </p>
              </div>
            </Link>
          )}
        </div>

        {/* Links secundários de histórico */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <Link
            href="/history"
            className="flex items-center justify-between p-4 bg-slate-900/50 hover:bg-slate-800/60 border border-slate-800 rounded-2xl text-xs text-slate-300 font-mono transition-colors"
          >
            <span className="flex items-center gap-2">
              <History size={16} className="text-blue-400" />
              Histórico & Exportação de Placas
            </span>
            <span className="text-slate-500">Acessar →</span>
          </Link>

          <Link
            href="/keys/history"
            className="flex items-center justify-between p-4 bg-slate-900/50 hover:bg-slate-800/60 border border-slate-800 rounded-2xl text-xs text-slate-300 font-mono transition-colors"
          >
            <span className="flex items-center gap-2">
              <History size={16} className="text-amber-400" />
              Histórico & Exportação de Chaves
            </span>
            <span className="text-slate-500">Acessar →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
