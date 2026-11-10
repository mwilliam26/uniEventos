import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, LogIn, Mail } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { inicioDoPapel, useAuth } from '../../hooks/useAuth';
import { useFormulario } from '../../hooks/useFormulario';
import { email, obrigatorio } from '../../utils/validacao';
import { toastErro } from '../../utils/notificacoes';

/** Só aceita redirecionar para caminhos internos permitidos ao papel */
function destino(redirect, papel) {
  if (!redirect || !redirect.startsWith('/') || redirect.startsWith('//')) return inicioDoPapel(papel);
  const ehAdmin = redirect.startsWith('/admin');
  if (ehAdmin && papel !== 'admin') return inicioDoPapel(papel);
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
    <div className="mx-auto max-w-md py-4 sm:py-10">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Entrar</h1>
        <p className="mt-1 text-sm text-slate-500">Acesse para se inscrever em eventos ou gerenciar o sistema</p>
      </div>
      <Card>
        <form onSubmit={(e) => entrar(e).catch(() => {})} className="space-y-4" noValidate>
          {erroGeral && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {erroGeral}
            </div>
          )}
          <Input label="E-mail" type="email" icone={Mail} autoComplete="email" placeholder="voce@uni.edu.br" {...campo('email')} />
          <Input label="Senha" type="password" icone={Lock} autoComplete="current-password" placeholder="Sua senha" {...campo('senha')} />
          <Button type="submit" icone={LogIn} carregando={enviando} className="w-full">
            Entrar
          </Button>
        </form>
      </Card>
      <p className="mt-6 text-center text-sm text-slate-600">
        Ainda não tem conta?{' '}
        <Link to={`/cadastro${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="font-medium text-brand-600 hover:text-brand-700">
          Cadastre-se como participante
        </Link>
      </p>
    </div>
  );
}
