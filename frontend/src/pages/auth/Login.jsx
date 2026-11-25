import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Info, Lock, LogIn, Mail } from 'lucide-react';
import Logo from '../../components/layout/Logo';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { inicioDoPapel, useAuth } from '../../hooks/useAuth';
import { useFormulario } from '../../hooks/useFormulario';
import { email, obrigatorio } from '../../utils/validacao';
import { toastErro } from '../../utils/notificacoes';

/** Só aceita redirecionar para caminhos internos (evita redirecionamento para outro site) */
function destino(redirect, papel) {
  if (!redirect || !redirect.startsWith('/') || redirect.startsWith('//')) return inicioDoPapel(papel);
  return redirect;
}

export default function Login() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const [erroGeral, setErroGeral] = useState('');
  const { campo, enviar, enviando } = useFormulario(
    { email: '', senha: '' },
    { email: [obrigatorio('Informe o e-mail'), email()], senha: [obrigatorio('Informe a senha')] }
  );

  if (usuario) return <Navigate to={destino(redirect, usuario.papel)} replace />;

  const entrar = enviar(async (v) => {
    setErroGeral('');
    try {
      const u = await login(v.email.trim(), v.senha);
      navigate(destino(redirect, u.papel), { replace: true });
    } catch (err) {
      if (err.status === 401) setErroGeral(err.message);
      else toastErro(err);
    }
  });

  return (
    <div className="flex min-h-screen flex-col bg-white lg:flex-row">
      {/* Painel editorial Alpine Evergreen */}
      <aside className="flex flex-col justify-between gap-8 bg-brand-600 px-6 py-8 text-white sm:px-10 lg:w-[44%] lg:max-w-[560px] lg:shrink-0 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" aria-label="UniEventos - início">
            <Logo subtitulo={null} invertido />
          </Link>
          <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-200 uppercase">CAMPUS 2026</span>
        </div>

        <div className="space-y-4">
          <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-200 uppercase">Agenda Universitária Unificada</p>
          <h2 className="text-3xl font-extrabold tracking-[-0.035em] text-white sm:text-4xl sm:leading-[44px]">
            Uma conta para participar e organizar.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-brand-100 sm:text-base">
            Inscreva-se em palestras, workshops e minicursos com ingresso QR instantâneo — ou publique seus próprios eventos no campus.
          </p>
        </div>

        <div className="hidden space-y-3 lg:block">
          <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-200 uppercase">Destaques da plataforma</p>
          <div className="flex items-center justify-between rounded-[10px] border border-white/15 bg-white/10 px-4 py-3.5">
            <div>
              <p className="text-sm font-bold text-white">Ingresso digital com QR code</p>
              <p className="text-xs text-brand-100">Emissão imediata e download em PNG</p>
            </div>
            <span className="rounded-md bg-white/15 px-2.5 py-1 font-mono text-[11px] font-semibold">QR</span>
          </div>
          <div className="flex items-center justify-between rounded-[10px] border border-white/15 bg-white/10 px-4 py-3.5">
            <div>
              <p className="text-sm font-bold text-white">Painel do organizador</p>
              <p className="text-xs text-brand-100">Check-in pela câmera e relatórios ao vivo</p>
            </div>
            <span className="rounded-md bg-white/15 px-2.5 py-1 font-mono text-[11px] font-semibold">LIVE</span>
          </div>
        </div>
      </aside>

      {/* Formulário */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-[420px] space-y-7">
          <div>
            <Link to="/" className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink">
              <ArrowLeft size={15} /> Voltar ao catálogo
            </Link>
            <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-600 uppercase">Acesso à Plataforma</p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.03em] text-ink">Entrar na sua conta</h1>
            <p className="mt-1.5 text-sm text-ink-muted">Entre para se inscrever em eventos ou gerenciar os seus.</p>
          </div>

          <form onSubmit={(e) => entrar(e).catch(() => {})} className="space-y-4" noValidate>
            {erroGeral && (
              <div className="rounded-[10px] border border-alpine-danger/30 bg-alpine-danger-soft px-3.5 py-2.5 text-sm font-medium text-alpine-danger" role="alert">
                {erroGeral}
              </div>
            )}
            <Input label="E-mail" type="email" icone={Mail} autoComplete="email" placeholder="voce@uni.edu.br" {...campo('email')} />
            <Input label="Senha" type="password" icone={Lock} autoComplete="current-password" placeholder="Sua senha" {...campo('senha')} />
            <Button type="submit" tamanho="lg" icone={LogIn} carregando={enviando} className="mt-1 w-full">
              Entrar
            </Button>
          </form>

          <div className="flex items-start gap-3 rounded-[10px] border border-line bg-surface px-4 py-3.5">
            <Info size={16} className="mt-0.5 shrink-0 text-brand-600" />
            <p className="text-xs leading-relaxed text-ink-muted">
              Uma mesma conta serve para se inscrever como participante e criar eventos no painel do organizador.
            </p>
          </div>

          <p className="border-t border-line pt-5 text-center text-sm text-ink-muted">
            Ainda não tem conta?{' '}
            <Link to={`/cadastro${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="font-bold text-brand-600 hover:text-brand-700">
              Crie sua conta
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
