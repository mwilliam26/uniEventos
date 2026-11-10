import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import Card from '../../components/ui/Card';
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
  // Só caminhos internos (evita redirecionar para outro site)
  const redirectSeguro = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : null;
  const { campo, enviar, enviando } = useFormulario({ nome: '', email: '', senha: '', confirmar: '', curso: '', telefone: '' }, REGRAS);

  // Já logado (inclusive logo após criar a conta): segue para onde a pessoa queria ir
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
      toastErro(err); // ex.: 409 e-mail já cadastrado
      throw err;
    }
  });

  return (
    <div className="mx-auto max-w-lg py-4 sm:py-8">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Criar conta</h1>
        <p className="mt-1 text-sm text-slate-500">Cadastre-se para participar e criar eventos acadêmicos</p>
      </div>
      <Card>
        <form onSubmit={(e) => cadastrar(e).catch(() => {})} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Input label="Nome completo" obrigatorio className="sm:col-span-2" autoComplete="name" {...campo('nome')} />
          <Input label="E-mail" type="email" obrigatorio className="sm:col-span-2" autoComplete="email" placeholder="voce@aluno.uni.edu.br" {...campo('email')} />
          <Input label="Senha" type="password" obrigatorio autoComplete="new-password" ajuda="Mínimo de 6 caracteres" {...campo('senha')} />
          <Input label="Confirmar senha" type="password" obrigatorio autoComplete="new-password" {...campo('confirmar')} />
          <Input label="Curso" placeholder="Ex.: Ciência da Computação" {...campo('curso')} />
          <Input label="Telefone" type="tel" placeholder="(11) 99999-9999" {...campo('telefone')} />
          <Button type="submit" icone={UserPlus} carregando={enviando} className="w-full sm:col-span-2">
            Criar conta
          </Button>
        </form>
      </Card>
      <p className="mt-6 text-center text-sm text-slate-600">
        Já tem conta?{' '}
        <Link to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="font-medium text-brand-600 hover:text-brand-700">
          Entrar
        </Link>
      </p>
    </div>
  );
}
