import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, CalendarPlus, ClipboardList, LayoutDashboard, LogIn, LogOut, Menu, UserRound, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../../hooks/useAuth';
import { iniciais } from '../../utils/formatacao';

/** Links do menu conforme quem está logado */
function linksPara(usuario) {
  const links = [{ to: '/', label: 'Eventos', icone: CalendarDays, end: true }];
  if (usuario?.papel === 'participante') {
    links.push({ to: '/minhas-inscricoes', label: 'Minhas inscrições', icone: ClipboardList });
    links.push({ to: '/perfil', label: 'Meu perfil', icone: UserRound });
  }
  // "Meus eventos" aparece para quem já organiza algum evento (e para o admin)
  if (usuario?.papel === 'admin' || usuario?.eventosOrganizados > 0) {
    links.push({ to: '/painel', label: usuario.papel === 'admin' ? 'Painel admin' : 'Meus eventos', icone: LayoutDashboard });
  }
  return links;
}

/**
 * Quem já organiza cria direto no painel; quem ainda não organiza (ou visitante,
 * que passa pelo login antes) vai para a página do primeiro evento.
 */
function BotaoCriarEvento({ className = '' }) {
  const { isOrganizador } = useAuth();
  return (
    <Link
      to={isOrganizador ? '/painel/eventos?novo=1' : '/criar-evento'}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-brand-600 px-4 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-brand-700 ${className}`}
    >
      <CalendarPlus size={16} /> Criar evento
    </Link>
  );
}

const classeLink = ({ isActive }) =>
  `flex items-center gap-2 rounded-[10px] px-3.5 py-2 text-sm transition-colors ${
    isActive ? 'bg-brand-50 font-semibold text-brand-600' : 'font-medium text-ink-muted hover:bg-surface hover:text-ink'
  }`;

/** Layout da área pública e do participante: barra de navegação Alpine no topo */
export default function LayoutPublico() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const links = linksPara(usuario);

  useEffect(() => {
    setMenuAberto(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const sair = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          <Link to="/" aria-label="UniEventos - início">
            <Logo subtitulo={null} tag="CAMPUS 2026" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map(({ to, label, icone: Icone, end }) => (
              <NavLink key={to} to={to} end={end} className={classeLink}>
                <Icone size={16} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {usuario ? (
              <>
                <BotaoCriarEvento />
                <div className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pr-3 pl-1.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
                    {iniciais(usuario.nome)}
                  </div>
                  <span className="max-w-36 truncate text-[13px] font-semibold text-ink">{usuario.nome}</span>
                </div>
                <button
                  onClick={sair}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted transition-colors hover:bg-surface hover:text-ink"
                  title="Sair"
                  aria-label="Sair"
                >
                  <LogOut size={17} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-[10px] px-3.5 py-2 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface hover:text-ink">
                  Entrar
                </Link>
                <Link
                  to="/cadastro"
                  className="inline-flex h-10 items-center rounded-[10px] border border-line-strong bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-surface"
                >
                  Criar conta
                </Link>
                <BotaoCriarEvento />
              </>
            )}
          </div>

          <button
            onClick={() => setMenuAberto((v) => !v)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-white text-ink hover:bg-surface md:hidden"
            aria-label="Menu"
            aria-expanded={menuAberto}
          >
            {menuAberto ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuAberto && (
          <div className="border-t border-line bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1">
              {links.map(({ to, label, icone: Icone, end }) => (
                <NavLink key={to} to={to} end={end} className={classeLink}>
                  <Icone size={18} />
                  {label}
                </NavLink>
              ))}
            </nav>
            <BotaoCriarEvento className="mt-3 w-full" />
            <div className="mt-4 border-t border-line pt-4">
              {usuario ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                      {iniciais(usuario.nome)}
                    </div>
                    <span className="truncate text-sm font-semibold text-ink">{usuario.nome}</span>
                  </div>
                  <button
                    onClick={sair}
                    className="flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-line px-3 py-2 text-xs font-semibold text-ink-muted hover:bg-surface hover:text-ink"
                  >
                    <LogOut size={15} /> Sair
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-line-strong bg-white text-sm font-semibold text-ink"
                  >
                    <LogIn size={15} /> Entrar
                  </Link>
                  <Link to="/cadastro" className="flex h-10 items-center justify-center rounded-[10px] bg-ink text-sm font-semibold text-white">
                    Criar conta
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-8 lg:px-12 lg:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:px-8 lg:px-12">
          <span className="text-[13px] font-medium text-ink-muted">UniEventos · Plataforma de Eventos Acadêmicos</span>
          <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-ink-subtle uppercase">OAT2 · Desenvolvimento de APIs · 2026</span>
        </div>
      </footer>
    </div>
  );
}
