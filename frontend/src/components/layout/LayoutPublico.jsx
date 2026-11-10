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

/** Abre o painel já com o formulário de novo evento (visitante passa pelo login antes) */
function BotaoCriarEvento({ className = '' }) {
  return (
    <Link
      to="/painel/eventos?novo=1"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium whitespace-nowrap text-white shadow-sm hover:bg-brand-700 ${className}`}
    >
      <CalendarPlus size={16} /> Criar evento
    </Link>
  );
}

const classeLink = ({ isActive }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

/** Layout da área pública e do participante: barra de navegação no topo */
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
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="UniEventos - início">
            <Logo subtitulo={null} />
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
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                    {iniciais(usuario.nome)}
                  </div>
                  <span className="max-w-40 truncate text-sm font-medium text-slate-700">{usuario.nome}</span>
                </div>
                <button onClick={sair} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                  <LogOut size={16} /> Sair
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Entrar
                </Link>
                <Link to="/cadastro" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50">
                  Criar conta
                </Link>
                <BotaoCriarEvento />
              </>
            )}
          </div>

          <button onClick={() => setMenuAberto((v) => !v)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Menu" aria-expanded={menuAberto}>
            {menuAberto ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuAberto && (
          <div className="border-t border-slate-100 px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {links.map(({ to, label, icone: Icone, end }) => (
                <NavLink key={to} to={to} end={end} className={classeLink}>
                  <Icone size={18} />
                  {label}
                </NavLink>
              ))}
            </nav>
            <BotaoCriarEvento className="mt-3 w-full" />
            <div className="mt-3 border-t border-slate-100 pt-3">
              {usuario ? (
                <div className="flex items-center justify-between">
                  <span className="truncate text-sm text-slate-600">{usuario.nome}</span>
                  <button onClick={sair} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
                    <LogOut size={16} /> Sair
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 py-2 text-sm font-medium text-slate-700">
                    <LogIn size={16} /> Entrar
                  </Link>
                  <Link to="/cadastro" className="rounded-lg bg-brand-600 py-2 text-center text-sm font-medium text-white">
                    Criar conta
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-400">
        UniEventos · OAT2 · Desenvolvimento de APIs
      </footer>
    </div>
  );
}
