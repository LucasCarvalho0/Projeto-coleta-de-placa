'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useMemo } from 'react';
import {
  LayoutDashboard,
  ScanBarcode,
  History,
  FileSpreadsheet,
  LogOut,
  Menu,
  X,
  KeyRound,
  UserPlus,
  ShieldAlert,
} from 'lucide-react';

interface NavBarProps {
  operatorName?: string;
}

const baseNavLinks = [
  { href: '/dashboard', label: 'Início', icon: LayoutDashboard },
  { href: '/collector', label: 'Cód. Barras', icon: ScanBarcode },
  { href: '/keys', label: 'Chaves', icon: KeyRound },
  { href: '/history', label: 'Histórico', icon: History },
  { href: '/history?export=1', label: 'Exportar', icon: FileSpreadsheet },
];

export default function NavBar({ operatorName }: NavBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isAdmin = operatorName === '116221';

  const visibleLinks = useMemo(() => {
    if (isAdmin) {
      // Inserir "Usuários" antes de Histórico para o Administrador
      return [
        baseNavLinks[0],
        baseNavLinks[1],
        baseNavLinks[2],
        { href: '/users', label: 'Usuários', icon: UserPlus },
        baseNavLinks[3],
        baseNavLinks[4],
      ];
    }
    return baseNavLinks;
  }, [isAdmin]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <nav className="sticky top-0 z-50 bg-slate-900 border-b border-slate-700/50 shadow-lg font-sans">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center font-black text-white text-sm group-hover:bg-red-500 transition-colors">
              N
            </div>
            <span className="font-semibold text-white hidden sm:block">Nissan Scan</span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {visibleLinks.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href.split('?')[0]));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-red-600/20 text-red-400 border border-red-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {operatorName && (
              <div className="hidden sm:flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded text-xs">
                {isAdmin && (
                  <span className="bg-red-600/30 text-red-400 font-bold px-1.5 py-0.2 rounded text-[10px] uppercase tracking-wider border border-red-500/30">
                    Admin
                  </span>
                )}
                <span className="text-slate-300 font-mono">
                  {operatorName}
                </span>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-400 transition-colors px-2 py-1.5 rounded hover:bg-red-600/10"
            >
              <LogOut size={15} />
              <span className="hidden sm:block">Sair</span>
            </button>
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-slate-400 hover:text-white p-1"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-700/50 py-3 space-y-1">
            {visibleLinks.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href.split('?')[0]));
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-red-600/20 text-red-400'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
