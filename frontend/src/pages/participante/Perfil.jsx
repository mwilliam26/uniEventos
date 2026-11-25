import { useEffect } from 'react';
import { Mail, Save } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Carregando } from '../../components/ui/Spinner';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';
import { useFormulario } from '../../hooks/useFormulario';
import { meService } from '../../services/meService';
import { iniciais } from '../../utils/formatacao';
import { minimo, obrigatorio, telefone } from '../../utils/validacao';
import { toastErro, toastSucesso } from '../../utils/notificacoes';

export default function Perfil() {
  const { usuario, atualizarUsuario } = useAuth();
  const { dados, carregando } = useApi(() => meService.perfil(), []);
  const { setValores, campo, enviar, enviando } = useFormulario(
    { nome: '', curso: '', telefone: '' },
    { nome: [obrigatorio('Informe seu nome'), minimo(2)], telefone: [telefone()] }
  );

  useEffect(() => {
    if (dados) setValores({ nome: dados.nome || '', curso: dados.curso || '', telefone: dados.telefone || '' });
  }, [dados, setValores]);

  const salvar = enviar(async (v) => {
    const payload = { nome: v.nome.trim(), curso: v.curso.trim() };
    if (v.telefone.trim()) payload.telefone = v.telefone.trim();
    try {
      const atualizado = await meService.atualizarPerfil(payload);
      atualizarUsuario({ ...usuario, nome: atualizado.nome, participante: atualizado });
      toastSucesso('Dados atualizados');
    } catch (err) {
      toastErro(err);
      throw err;
    }
  });

  if (carregando && !dados) return <Carregando texto="Carregando seus dados..." />;

  const nomeExibicao = dados?.nome || usuario?.nome || 'Participante';

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Conta Acadêmica"
        titulo="Meu perfil"
        descricao="Mantenha seus dados atualizados para certificados, avisos e emissão de ingressos."
      />

      <div className="grid gap-6 md:grid-cols-[270px_1fr] md:items-start">
        <aside className="flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-8 text-center">
          <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-brand-600 text-2xl font-extrabold text-white">
            {iniciais(nomeExibicao)}
          </div>
          <p className="mt-4 text-lg font-bold tracking-[-0.02em] text-ink">{nomeExibicao}</p>
          {dados?.curso && <p className="mt-0.5 text-[13px] font-medium text-ink-muted">{dados.curso}</p>}
          <span className="mt-3 rounded-full bg-brand-50 px-3 py-1 font-mono text-[11px] font-semibold text-brand-600 uppercase ring-1 ring-brand-200 ring-inset">
            Participante
          </span>
          <p className="mt-5 border-t border-line pt-4 font-mono text-xs break-all text-ink-subtle">{usuario?.email}</p>
        </aside>

        <Card>
          <form onSubmit={(e) => salvar(e).catch(() => {})} className="grid gap-4 sm:grid-cols-2" noValidate>
            <Input
              label="E-mail (login)"
              icone={Mail}
              value={usuario?.email || ''}
              disabled
              className="sm:col-span-2"
              ajuda="O e-mail de acesso não pode ser alterado por aqui."
            />
            <Input label="Nome completo" obrigatorio className="sm:col-span-2" {...campo('nome')} />
            <Input label="Curso" placeholder="Ex.: Ciência da Computação" {...campo('curso')} />
            <Input label="Telefone" type="tel" placeholder="(11) 99999-9999" {...campo('telefone')} />
            <div className="flex justify-end border-t border-line pt-4 sm:col-span-2">
              <Button type="submit" tamanho="lg" icone={Save} carregando={enviando} className="w-full sm:w-auto">
                Salvar alterações
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
