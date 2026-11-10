import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, ClipboardList, ExternalLink, LayoutDashboard, LogOut, Menu, Mic, ScanQrCode, Users, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../../hooks/useAuth';
import { iniciais } from '../../utils/formatacao';

/** Itens do painel. "somenteAdmin" aparece só para o super admin. */
const LINKS = [
  { to: '/painel', label: 'Visão geral', icone: LayoutDashboard, end: true },
  { to: '/painel/eventos', label: 'Meus eventos', icone: CalendarDays },
  { to: '/painel/inscricoes', label: 'Inscrições', icone: ClipboardList },
  { to: '/painel/check-in', label: 'Check-in (QR code)', icone: ScanQrCode },
  { to: '/painel/palestrantes', label: 'Palestrantes', icone: Mic },
  { to: '/painel/participantes', label: 'Participantes', icone: Users, somenteAdmin: true },
];

function Navegacao({ aoNavegar }) {
  const { isAdmin } = useAuth();
  return (
    <nav className="flex flex-col gap-1">
      {LINKS.filter((l) => !l.somenteAdmin || isAdmin).map(({ to, label, icone: Icone, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={aoNavegar}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`
          }
        >
          <Icone size={18} />
          {label}
        </NavLink>
      ))}
      <Link
        to="/"
        onClick={aoNavegar}
        className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      >
        <ExternalLink size={18} />
        Voltar ao site
      </Link>
    </nav>
  );
}

/** Usuário logado + botão de sair (rodapé da sidebar) */
function UsuarioAtual() {
  const { usuario, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
        {iniciais(usuario?.nome)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-800">{usuario?.nome}</p>
        <p className="truncate text-xs text-slate-500">{isAdmin ? 'Administrador' : 'Organizador'}</p>
      </div>
      <button
        onClick={() => {
          logout();
          navigate('/');
        }}
        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        title="Sair"
        aria-label="Sair"
      >
        <LogOut size={18} />
      </button>
    </div>
  );
}

/** Painel do organizador: sidebar fixa no desktop e menu deslizante no celular */
export default function Layout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();
  const subtitulo = isAdmin ? 'Painel administrativo' : 'Painel do organizador';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-5 lg:flex">
        <Link to="/" className="mb-8 px-2">
          <Logo subtitulo={subtitulo} />
        </Link>
        <Navegacao />
        <div className="mt-auto">
          <UsuarioAtual />
        </div>
      </aside>

      {/* Topbar celular */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <Logo subtitulo={subtitulo} />
        <button onClick={() => setMenuAberto(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Abrir menu">
          <Menu size={22} />
        </button>
      </header>

      {/* Menu deslizante celular */}
      {menuAberto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMenuAberto(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white px-4 py-5 shadow-xl">
            <div className="mb-8 flex items-center justify-between px-2">
              <Logo subtitulo={subtitulo} />
              <button onClick={() => setMenuAberto(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Fechar menu">
                <X size={20} />
              </button>
            </div>
            <Navegacao aoNavegar={() => setMenuAberto(false)} />
            <div className="mt-auto">
              <UsuarioAtual />
            </div>
          </div>
        </div>
      )}

      <main className="px-4 py-6 sm:px-6 lg:ml-64 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
