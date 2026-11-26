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
  Eye,
  EyeOff,
  Trash2,
  Power,
  Shield,
  ShieldCheck,
  Crown,
  Sparkles,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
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
  const { user, checkAuth } = useAuthStore();

  // Estados do formulário
  const [nome, setNome] = useState('');
  const [matricula, setMatricula] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [cadastrando, setCadastrando] = useState(false);
  const [erroForm, setErroForm] = useState('');

  // Estados da listagem
  const [operadores, setOperadores] = useState<OperatorItem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [operadorParaExcluir, setOperadorParaExcluir] = useState<OperatorItem | null>(null);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);
  const [alterandoStatusId, setAlterandoStatusId] = useState<number | null>(null);

  // Verificar se o usuário logado é o Lucas (Admin 116221)
  useEffect(() => {
    if (!user) {
      checkAuth();
    }
  }, [user, checkAuth]);

  useEffect(() => {
    if (user && user.matricula !== '116221') {
      toast.error('Acesso restrito ao administrador principal.');
      router.replace('/dashboard');
    }
  }, [user, router]);

  // Carregar lista de operadores
  const carregarOperadores = useCallback(async () => {
    try {
      const res = await fetch('/api/operators');
      if (res.ok) {
        const data = await res.json();
        setOperadores(data.operators || []);
      } else if (res.status === 403) {
        router.replace('/dashboard');
      }
    } catch (err) {
      console.error('Erro ao buscar operadores:', err);
    } finally {
      setCarregando(false);
    }
  }, [router]);

  useEffect(() => {
    carregarOperadores();
  }, [carregarOperadores]);

  // Submeter cadastro
  const handleCadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroForm('');

    const nomeLimpo = nome.trim();
    const matLimpa = matricula.trim();
    const senhaLimpa = senha.trim();

    if (!nomeLimpo) {
      setErroForm('O Nome do Operador é obrigatório.');
      return;
    }
    if (!matLimpa) {
      setErroForm('A Matrícula é obrigatória.');
      return;
    }
    if (!senhaLimpa) {
      setErroForm('A Senha de Acesso é obrigatória.');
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
          nome: nomeLimpo,
          matricula: matLimpa,
          senha: senhaLimpa,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErroForm(data.error || 'Erro ao cadastrar colaborador.');
        toast.error(data.error || 'Falha ao cadastrar.');
      } else {
        toast.success(`Colaborador ${data.operator.nome} cadastrado com sucesso!`);
        setNome('');
        setMatricula('');
        setSenha('');
        setMostrarSenha(false);
        setErroForm('');
        carregarOperadores();
      }
    } catch {
      setErroForm('Erro de conexão com o servidor.');
      toast.error('Erro de conexão ao cadastrar.');
    } finally {
      setCadastrando(false);
    }
  };

  // Alternar status ativo/inativo
  const handleToggleStatus = async (op: OperatorItem) => {
    if (op.matricula === '116221') {
      toast.error('O Administrador principal não pode ser inativado.');
      return;
    }

    const novoStatus = !op.ativo;
    setAlterandoStatusId(op.id);
    try {
      const res = await fetch('/api/operators', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: op.id, ativo: novoStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Erro ao alterar status.');
      } else {
        toast.success(novoStatus ? `${op.nome} ativado com sucesso!` : `${op.nome} inativado com sucesso.`);
        setOperadores((prev) =>
          prev.map((item) => (item.id === op.id ? { ...item, ativo: novoStatus } : item))
        );
      }
    } catch {
      toast.error('Erro de conexão.');
    } finally {
      setAlterandoStatusId(null);
    }
  };

  // Excluir colaborador
  const handleConfirmarExclusao = async () => {
    if (!operadorParaExcluir) return;

    if (operadorParaExcluir.matricula === '116221') {
      toast.error('O Administrador principal não pode ser excluído.');
      setOperadorParaExcluir(null);
      return;
    }

    const id = operadorParaExcluir.id;
    const nomeExcluido = operadorParaExcluir.nome;
    setExcluindoId(id);

    try {
      const res = await fetch(`/api/operators?id=${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Erro ao excluir colaborador.');
      } else {
        toast.success(`Colaborador ${nomeExcluido} excluído do sistema.`);
        setOperadores((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      toast.error('Erro de conexão ao excluir.');
    } finally {
      setExcluindoId(null);
      setOperadorParaExcluir(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 font-sans">
      {/* Topo / Voltar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="p-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700/60"
            title="Voltar ao Dashboard"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                <Users size={28} className="text-red-500" />
                Gestão de Usuários & Colaboradores
              </h1>
              <span className="bg-red-600/20 text-red-400 text-xs font-bold px-2.5 py-0.5 rounded-full border border-red-500/30 uppercase tracking-wider flex items-center gap-1">
                <Crown size={12} />
                Admin Lucas
              </span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
              Cadastre novos colaboradores, controle permissões, inative ou exclua usuários do sistema.
            </p>
          </div>
        </div>

        {/* Total de Colaboradores Cadastrados */}
        <div className="bg-slate-900 border border-slate-800 px-5 py-2.5 rounded-2xl flex items-center gap-3 shadow-lg">
          <div className="w-9 h-9 rounded-xl bg-red-600/15 flex items-center justify-center text-red-400">
            <Users size={18} />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-mono uppercase">Total de Funcionários</p>
            <p className="text-xl font-black text-white font-mono">{operadores.length}</p>
          </div>
        </div>
      </div>

      {/* Grid: Formulário de Cadastro + Informações */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card Formulário */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-red-600/15 flex items-center justify-center text-red-400">
              <UserPlus size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Cadastrar Novo Colaborador</h2>
              <p className="text-xs text-slate-400">
                Todos os campos são obrigatórios. O novo usuário começará com coletas zeradas.
              </p>
            </div>
          </div>

          <form onSubmit={handleCadastrar} className="space-y-4">
            {/* Campo: Nome do Operador */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1">
                Nome do Operador <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Carlos Oliveira de Paula"
                required
                className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-2xl px-4 py-3 text-white placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all font-sans"
                disabled={cadastrando}
              />
            </div>

            {/* Grid: Matrícula + Senha com Olhinho */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1">
                  Matrícula (Login) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={matricula}
                  onChange={(e) => setMatricula(e.target.value)}
                  placeholder="Ex: 119540"
                  required
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-2xl px-4 py-3 text-white placeholder-slate-600 text-base font-mono focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
                  disabled={cadastrando}
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1">
                  Senha de Acesso <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={mostrarSenha ? 'text' : 'password'}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    required
                    className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-2xl px-4 py-3 pr-12 text-white placeholder-slate-600 text-base focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
                    disabled={cadastrando}
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-300 transition-colors"
                    title={mostrarSenha ? 'Ocultar senha' : 'Ver senha'}
                  >
                    {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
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
                  Cadastrando...
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Cadastrar Colaborador
                </>
              )}
            </button>
          </form>
        </div>

        {/* Card Informativo de Administração */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center gap-2 text-red-400 mb-3">
              <ShieldCheck size={20} />
              <h3 className="font-bold text-sm">Privilégios de Administrador</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Como Lucas Carvalho (matrícula 116221), você possui controle total dos acessos de equipe.
            </p>

            <div className="space-y-3 mt-4 text-xs font-mono text-slate-300">
              <div className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80 flex items-start gap-2.5">
                <Sparkles size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Novos colaboradores começam com 0 coletas e possuem métricas próprias</span>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80 flex items-start gap-2.5">
                <Power size={16} className="text-amber-400 shrink-0 mt-0.5" />
                <span>Inative temporariamente o acesso de qualquer operador</span>
              </div>
              <div className="p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80 flex items-start gap-2.5">
                <Trash2 size={16} className="text-red-400 shrink-0 mt-0.5" />
                <span>Exclua colaboradores definitivamente quando necessário</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 pt-4 border-t border-slate-800/80 flex items-center justify-between mt-4">
            <span>Nissan do Brasil</span>
            <span>Painel Master Admin</span>
          </div>
        </div>
      </div>

      {/* SEÇÃO: Tabela de Colaboradores Cadastrados */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-red-500" />
            <h2 className="text-lg font-bold text-white tracking-wide">
              Colaboradores Cadastrados no Sistema ({operadores.length})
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
            Carregando colaboradores...
          </div>
        ) : operadores.length === 0 ? (
          <div className="py-12 text-center text-slate-500 font-mono text-xs">
            Nenhum colaborador encontrado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-slate-400 font-mono text-xs uppercase bg-slate-950/50">
                <tr>
                  <th className="py-3 px-4 font-normal">Colaborador</th>
                  <th className="py-3 px-4 font-normal">Matrícula</th>
                  <th className="py-3 px-4 font-normal text-center">
                    <span className="flex items-center justify-center gap-1">
                      <Car size={13} className="text-blue-400" />
                      Placas
                    </span>
                  </th>
                  <th className="py-3 px-4 font-normal text-center">
                    <span className="flex items-center justify-center gap-1">
                      <KeyRound size={13} className="text-amber-400" />
                      Chaves
                    </span>
                  </th>
                  <th className="py-3 px-4 font-normal text-center">Status</th>
                  <th className="py-3 px-4 font-normal text-right">Ações (Admin)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs sm:text-sm">
                {operadores.map((op) => {
                  const isLucasMaster = op.matricula === '116221';
                  return (
                    <tr
                      key={op.id}
                      className={`hover:bg-slate-800/30 transition-colors ${
                        !op.ativo ? 'opacity-60 bg-slate-950/40' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 text-white font-semibold flex items-center gap-2">
                        {isLucasMaster && (
                          <span title="Administrador Master" className="inline-flex items-center">
                            <Crown size={15} className="text-amber-400 shrink-0" />
                          </span>
                        )}
                        <span>{op.nome}</span>
                        {isLucasMaster && (
                          <span className="bg-amber-500/20 text-amber-300 text-[10px] font-mono px-1.5 py-0.2 rounded border border-amber-500/30">
                            MASTER
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 font-mono">
                        {op.matricula}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold font-mono text-blue-400">
                        {op._count?.scans ?? 0}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold font-mono text-amber-400">
                        {op._count?.keyScans ?? 0}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {op.ativo ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 size={12} />
                            Ativo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-700/50 text-slate-400 border border-slate-600">
                            Inativo
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {isLucasMaster ? (
                          <span className="text-[11px] text-slate-500 font-mono italic">
                            Protegido
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            {/* Botão Ativar / Inativar */}
                            <button
                              onClick={() => handleToggleStatus(op)}
                              disabled={alterandoStatusId === op.id}
                              className={`p-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-all ${
                                op.ativo
                                  ? 'bg-amber-950/30 border-amber-800/40 text-amber-300 hover:bg-amber-900/50'
                                  : 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/50'
                              }`}
                              title={op.ativo ? 'Inativar colaborador' : 'Ativar colaborador'}
                            >
                              <Power size={14} />
                              <span className="hidden sm:inline">
                                {op.ativo ? 'Inativar' : 'Ativar'}
                              </span>
                            </button>

                            {/* Botão Excluir */}
                            <button
                              onClick={() => setOperadorParaExcluir(op)}
                              className="p-1.5 rounded-xl border border-red-900/40 bg-red-950/30 text-red-300 hover:bg-red-900/60 transition-all text-xs flex items-center gap-1"
                              title="Excluir colaborador"
                            >
                              <Trash2 size={14} />
                              <span className="hidden sm:inline">Excluir</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO */}
      {operadorParaExcluir && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-red-500/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4 text-red-400">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 flex items-center justify-center shrink-0">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Excluir Colaborador</h3>
                <p className="text-xs text-red-300">Esta ação não poderá ser desfeita.</p>
              </div>
            </div>

            <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 mb-6 space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Nome:</span>
                <span className="text-white font-bold">{operadorParaExcluir.nome}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Matrícula:</span>
                <span className="text-slate-300 font-bold">{operadorParaExcluir.matricula}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Placas registradas:</span>
                <span className="text-blue-400">{operadorParaExcluir._count?.scans ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Chaves registradas:</span>
                <span className="text-amber-400">{operadorParaExcluir._count?.keyScans ?? 0}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleConfirmarExclusao}
                disabled={excluindoId === operadorParaExcluir.id}
                className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                {excluindoId === operadorParaExcluir.id ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Excluindo...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Confirmar Exclusão
                  </>
                )}
              </button>
              <button
                onClick={() => setOperadorParaExcluir(null)}
                disabled={excluindoId === operadorParaExcluir.id}
                className="px-5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-3 rounded-xl transition-all text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
