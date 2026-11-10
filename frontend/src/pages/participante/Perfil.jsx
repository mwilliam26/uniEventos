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

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader titulo="Meu perfil" descricao="Mantenha seus dados atualizados para os certificados e avisos" />
      <Card>
        <form onSubmit={(e) => salvar(e).catch(() => {})} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Input label="E-mail (login)" icone={Mail} value={usuario?.email || ''} disabled className="sm:col-span-2" ajuda="O e-mail de acesso não pode ser alterado por aqui." />
          <Input label="Nome completo" obrigatorio className="sm:col-span-2" {...campo('nome')} />
          <Input label="Curso" placeholder="Ex.: Ciência da Computação" {...campo('curso')} />
          <Input label="Telefone" type="tel" placeholder="(11) 99999-9999" {...campo('telefone')} />
          <div className="flex justify-end sm:col-span-2">
            <Button type="submit" icone={Save} carregando={enviando}>
              Salvar alterações
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
