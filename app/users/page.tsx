'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  UserPlus,
  Users,
  Car,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Shield,
  Clock,
  Sparkles,
  Lock,
  BadgeCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface OperatorItem {
  id: number;
  nome: string;
  matricula: string;
  ativo: boolean;
  createdAt: string;
  _count: {
    scans: number;
    keyScans: number;
  };
}

export default function UsersPage() {
  const router = useRouter();

  // Estados do formulário
  const [nome, setNome] = useState('');
  const [matricula, setMatricula] = useState('');
  const [senha, setSenha] = useState('');
  const [cadastrando, setCadastrando] = useState(false);
  const [erroForm, setErroForm] = useState('');

  // Estados da listagem
  const [operadores, setOperadores] = useState<OperatorItem[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Carregar lista de operadores
  const carregarOperadores = useCallback(async () => {
    try {
      const res = await fetch('/api/operators');
      if (res.ok) {
        const data = await res.json();
        setOperadores(data.operators || []);
      }
    } catch (err) {
      console.error('Erro ao buscar operadores:', err);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarOperadores();
  }, [carregarOperadores]);

  // Submeter cadastro
  const handleCadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroForm('');

    const matLimpa = matricula.trim();
    const senhaLimpa = senha.trim();
    const nomeLimpo = nome.trim();

    if (!matLimpa || !senhaLimpa) {
      setErroForm('Por favor, preencha a Matrícula e a Senha.');
      return;
    }

    if (senhaLimpa.length < 4) {
      setErroForm('A senha deve ter no mínimo 4 caracteres.');
      return;
    }

    setCadastrando(true);
    try {
      const res = await fetch('/api/operators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nomeLimpo || `Operador ${matLimpa}`,
          matricula: matLimpa,
          senha: senhaLimpa,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErroForm(data.error || 'Erro ao cadastrar operador.');
        toast.error(data.error || 'Falha ao cadastrar.');
      } else {
        toast.success(`Operador ${data.operator.nome} (${data.operator.matricula}) cadastrado com sucesso!`);
        setNome('');
        setMatricula('');
        setSenha('');
        setErroForm('');
        carregarOperadores();
      }
    } catch {
      setErroForm('Erro de conexão com o servidor.');
      toast.error('Erro de conexão ao cadastrar operador.');
    } finally {
      setCadastrando(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Topo / Voltar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            title="Voltar ao Dashboard"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
              <Users size={28} className="text-red-500" />
              Gestão de Usuários & Operadores
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
              Cada operador cadastrado inicia com seus contadores zerados e possui controle individual.
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Formulário de Cadastro + Informação */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card Formulário */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-red-600/15 flex items-center justify-center text-red-400">
              <UserPlus size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Cadastrar Novo Usuário</h2>
              <p className="text-xs text-slate-400">
                Informe os dados de acesso para o novo operador.
              </p>
            </div>
          </div>

          <form onSubmit={handleCadastrar} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Nome do Operador (Opcional)
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Carlos Henrique da Silva"
                className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-2xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
                disabled={cadastrando}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Matrícula (Login) <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={matricula}
                  onChange={(e) => setMatricula(e.target.value)}
                  placeholder="Ex: 119420"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-2xl px-4 py-3 text-white placeholder-slate-600 text-base font-mono focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
                  disabled={cadastrando}
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Senha de Acesso <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Mínimo 4 dígitos"
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-2xl px-4 py-3 text-white placeholder-slate-600 text-base focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
                    disabled={cadastrando}
                  />
                  <Lock size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600" />
                </div>
              </div>
            </div>

            {erroForm && (
              <div className="flex items-center gap-2 bg-red-900/30 border border-red-700/50 text-red-300 rounded-2xl p-3 text-xs">
                <AlertCircle size={16} className="shrink-0" />
                <span>{erroForm}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={cadastrando}
              className="w-full sm:w-auto px-8 py-3.5 bg-red-600 hover:bg-red-500 disabled:bg-red-800 disabled:opacity-60 text-white font-bold rounded-2xl transition-all shadow-lg shadow-red-950/50 flex items-center justify-center gap-2 text-sm cursor-pointer mt-2"
            >
              {cadastrando ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Cadastrando Operador...
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Cadastrar Usuário
                </>
              )}
            </button>
          </form>
        </div>

        {/* Card Informativo */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 mb-3">
              <Sparkles size={18} />
              <h3 className="font-bold text-sm">Controle Individual</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ao cadastrar um novo colega com matrícula e senha, a conta dele começará do zero.
            </p>
            <div className="space-y-3 mt-4 text-xs font-mono text-slate-300">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center gap-2">
                <BadgeCheck size={16} className="text-blue-400 shrink-0" />
                <span>Placas bipadas ficam vinculadas ao operador</span>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center gap-2">
                <BadgeCheck size={16} className="text-amber-400 shrink-0" />
                <span>Chaves bipadas ficam vinculadas ao operador</span>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center gap-2">
                <BadgeCheck size={16} className="text-emerald-400 shrink-0" />
                <span>Cada um acompanha seu próprio total e o geral</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 pt-4 border-t border-slate-800/80 flex items-center justify-between mt-4">
            <span>Nissan do Brasil</span>
            <span>Controle de Operadores</span>
          </div>
        </div>
      </div>

      {/* SEÇÃO: Operadores Cadastrados */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-slate-400" />
            <h2 className="text-lg font-bold text-white tracking-wide">
              Operadores Cadastrados no Sistema ({operadores.length})
            </h2>
          </div>
          <button
            onClick={carregarOperadores}
            className="text-xs text-slate-400 hover:text-white transition-colors font-mono"
          >
            Atualizar Lista ↻
          </button>
        </div>

        {carregando ? (
          <div className="py-12 text-center text-slate-500 font-mono text-xs">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Carregando operadores...
          </div>
        ) : operadores.length === 0 ? (
          <div className="py-12 text-center text-slate-500 font-mono text-xs">
            Nenhum operador encontrado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-slate-400 font-mono text-xs uppercase bg-slate-950/50">
                <tr>
                  <th className="py-3 px-4 font-normal">Operador</th>
                  <th className="py-3 px-4 font-normal">Matrícula</th>
                  <th className="py-3 px-4 font-normal text-center">
                    <span className="flex items-center justify-center gap-1">
                      <Car size={13} className="text-blue-400" />
                      Placas Coletadas
                    </span>
                  </th>
                  <th className="py-3 px-4 font-normal text-center">
                    <span className="flex items-center justify-center gap-1">
                      <KeyRound size={13} className="text-amber-400" />
                      Chaves Coletadas
                    </span>
                  </th>
                  <th className="py-3 px-4 font-normal text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-xs sm:text-sm">
                {operadores.map((op) => (
                  <tr key={op.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 text-white font-semibold">
                      {op.nome}
                    </td>
                    <td className="py-3 px-4 text-slate-300 font-mono">
                      {op.matricula}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-blue-400">
                      {op._count?.scans ?? 0}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-amber-400">
                      {op._count?.keyScans ?? 0}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 size={12} />
                        Ativo
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
