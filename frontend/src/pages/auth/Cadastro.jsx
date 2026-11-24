import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Mail, UserPlus } from 'lucide-react';
import Logo from '../../components/layout/Logo';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { inicioDoPapel, useAuth } from '../../hooks/useAuth';
import { useFormulario } from '../../hooks/useFormulario';
import { email, minimo, obrigatorio, telefone } from '../../utils/validacao';
import { toastErro, toastSucesso } from '../../utils/notificacoes';

const REGRAS = {
  nome: [obrigatorio('Informe seu nome'), minimo(2)],
  email: [obrigatorio('Informe seu e-mail'), email()],
  senha: [obrigatorio('Crie uma senha'), minimo(6)],
  confirmar: [obrigatorio('Repita a senha'), (v, todos) => (v !== todos.senha ? 'As senhas não conferem' : null)],
  telefone: [telefone()],
};

/** Cadastro público: cria a conta e o participante, e já entra logado */
export default function Cadastro() {
  const { usuario, registro } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const redirectSeguro = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : null;
  const { campo, enviar, enviando } = useFormulario({ nome: '', email: '', senha: '', confirmar: '', curso: '', telefone: '' }, REGRAS);

  if (usuario) return <Navigate to={redirectSeguro || inicioDoPapel(usuario.papel)} replace />;

  const cadastrar = enviar(async (v) => {
    const dados = { nome: v.nome.trim(), email: v.email.trim(), senha: v.senha };
    if (v.curso.trim()) dados.curso = v.curso.trim();
    if (v.telefone.trim()) dados.telefone = v.telefone.trim();
    try {
      const u = await registro(dados);
      toastSucesso(`Bem-vindo(a), ${u.nome.split(' ')[0]}! Sua conta foi criada.`);
      navigate(redirectSeguro || '/', { replace: true });
    } catch (err) {
      toastErro(err);
      throw err;
    }
  });

  return (
    <div className="flex min-h-screen flex-col-reverse bg-white lg:flex-row">
      {/* Formulário à esquerda no desktop */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-[520px] space-y-6">
          <div>
            <Link to="/" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink">
              <ArrowLeft size={15} /> Voltar ao catálogo
            </Link>
            <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-600 uppercase">Cadastro Gratuito</p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.03em] text-ink">Criar sua conta</h1>
            <p className="mt-1.5 text-sm text-ink-muted">Cadastre-se para se inscrever e organizar eventos acadêmicos.</p>
          </div>

          <form onSubmit={(e) => cadastrar(e).catch(() => {})} className="grid gap-4 sm:grid-cols-2" noValidate>
            <Input label="Nome completo" obrigatorio className="sm:col-span-2" autoComplete="name" placeholder="Ex.: Maria Silva" {...campo('nome')} />
            <Input
              label="E-mail institucional ou pessoal"
              type="email"
              icone={Mail}
              obrigatorio
              className="sm:col-span-2"
              autoComplete="email"
              placeholder="voce@aluno.uni.edu.br"
              {...campo('email')}
            />
            <Input label="Senha" type="password" obrigatorio autoComplete="new-password" ajuda="Mínimo de 6 caracteres" {...campo('senha')} />
            <Input label="Confirmar senha" type="password" obrigatorio autoComplete="new-password" {...campo('confirmar')} />
            <Input label="Curso" placeholder="Ex.: Ciência da Computação" {...campo('curso')} />
            <Input label="Telefone" type="tel" placeholder="(11) 99999-9999" {...campo('telefone')} />
            <Button type="submit" tamanho="lg" icone={UserPlus} carregando={enviando} className="mt-1 w-full sm:col-span-2">
              Criar conta
            </Button>
          </form>

          <p className="border-t border-line pt-5 text-center text-sm text-ink-muted">
            Já tem conta?{' '}
            <Link to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="font-bold text-brand-600 hover:text-brand-700">
              Entrar
            </Link>
          </p>
        </div>
      </main>

      {/* Painel editorial Alpine Evergreen à direita no desktop (no topo no mobile) */}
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
            Participe dos encontros do campus.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-brand-100 sm:text-base">
            Receba seu ingresso digital com QR code em segundos, acompanhe suas presenças e organize palestras, workshops e minicursos.
          </p>
        </div>

        <div className="hidden space-y-3 lg:block">
          <div className="flex items-center justify-between rounded-[10px] border border-white/15 bg-white/10 px-4 py-3.5">
            <div>
              <p className="text-sm font-bold text-white">Inscrição em um clique</p>
              <p className="text-xs text-brand-100">Controle de vagas atualizado em tempo real</p>
            </div>
            <span className="rounded-md bg-white/15 px-2.5 py-1 font-mono text-[11px] font-semibold">100%</span>
          </div>
          <div className="flex items-center justify-between rounded-[10px] border border-white/15 bg-white/10 px-4 py-3.5">
            <div>
              <p className="text-sm font-bold text-white">Qualquer usuário pode organizar</p>
              <p className="text-xs text-brand-100">Crie eventos e gerencie check-in dos inscritos</p>
            </div>
            <span className="rounded-md bg-white/15 px-2.5 py-1 font-mono text-[11px] font-semibold">LIVRE</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
