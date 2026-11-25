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
            `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm transition-colors ${
              isActive ? 'bg-brand-50 font-semibold text-brand-600' : 'font-medium text-ink-muted hover:bg-surface hover:text-ink'
            }`
          }
        >
          <Icone size={18} className="shrink-0" />
          {label}
        </NavLink>
      ))}
      <div className="my-2 h-px bg-line" />
      <Link
        to="/"
        onClick={aoNavegar}
        className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-medium text-ink-subtle transition-colors hover:bg-surface hover:text-ink"
      >
        <ExternalLink size={16} className="shrink-0" />
        Voltar ao site público
      </Link>
    </nav>
  );
}

/** Usuário logado + botão de sair (rodapé da sidebar) */
function UsuarioAtual() {
  const { usuario, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-2.5 rounded-[10px] border border-line bg-surface p-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
        {iniciais(usuario?.nome)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold text-ink">{usuario?.nome}</p>
        <p className="truncate text-[11px] font-medium text-ink-muted">{isAdmin ? 'Super Admin' : 'Organizador'}</p>
      </div>
      <button
        onClick={() => {
          logout();
          navigate('/');
        }}
        className="cursor-pointer rounded-lg p-1.5 text-ink-subtle transition-colors hover:bg-white hover:text-ink"
        title="Sair"
        aria-label="Sair"
      >
        <LogOut size={16} />
      </button>
    </div>
  );
}

/** Painel do organizador Alpine: sidebar fixa no desktop e drawer deslizante no celular */
export default function Layout() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();
  const subtitulo = isAdmin ? 'Painel Administrativo' : 'Painel Organizador';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-surface">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-[268px] flex-col border-r border-line bg-white px-4 py-6 lg:flex">
        <Link to="/" className="mb-7 px-2">
          <Logo subtitulo={subtitulo} />
        </Link>
        <Navegacao />
        <div className="mt-auto pt-4">
          <UsuarioAtual />
        </div>
      </aside>

      {/* Topbar celular */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
        <Link to="/">
          <Logo subtitulo={subtitulo} />
        </Link>
        <button
          onClick={() => setMenuAberto(true)}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-white text-ink hover:bg-surface"
          aria-label="Abrir menu"
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Menu deslizante celular */}
      {menuAberto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/55 backdrop-blur-[1px]" onClick={() => setMenuAberto(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-line bg-white px-4 py-6">
            <div className="mb-7 flex items-center justify-between px-2">
              <Logo subtitulo={subtitulo} />
              <button
                onClick={() => setMenuAberto(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-surface hover:text-ink"
                aria-label="Fechar menu"
              >
                <X size={18} />
              </button>
            </div>
            <Navegacao aoNavegar={() => setMenuAberto(false)} />
            <div className="mt-auto pt-4">
              <UsuarioAtual />
            </div>
          </div>
        </div>
      )}

      <main className="px-4 py-6 sm:px-6 lg:ml-[268px] lg:px-10 lg:py-9">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
