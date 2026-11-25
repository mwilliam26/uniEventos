import PessoasCrud from '../components/PessoasCrud';
import { palestrantesService } from '../services/palestrantesService';
import { email, minimo, obrigatorio } from '../utils/validacao';

const config = {
  titulo: 'Palestrantes',
  singular: 'palestrante',
  descricao: 'Professores e convidados que ministram os eventos',
  service: palestrantesService,
  filtroTexto: { chave: 'area', placeholder: 'Filtrar por área...' },
  campos: [
    { nome: 'nome', label: 'Nome', obrigatorio: true, placeholder: 'Nome completo' },
    { nome: 'email', label: 'E-mail', obrigatorio: true, tipo: 'email', placeholder: 'nome@uni.edu.br' },
    { nome: 'area', label: 'Área', largo: true, placeholder: 'Ex.: Inteligência Artificial' },
    { nome: 'bio', label: 'Bio', tipo: 'textarea', largo: true, placeholder: 'Breve apresentação' },
  ],
  regras: {
    nome: [obrigatorio('Informe o nome'), minimo(2)],
    email: [obrigatorio('Informe o e-mail'), email()],
  },
  colunasExtras: [
    {
      chave: 'area',
      titulo: 'Área',
      className: 'hidden md:table-cell',
      render: (p) =>
        p.area ? (
          <span className="inline-flex rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-ink">{p.area}</span>
        ) : (
          '—'
        ),
    },
    {
      chave: 'bio',
      titulo: 'Bio',
      className: 'hidden lg:table-cell max-w-sm',
      render: (p) => <span className="line-clamp-2 text-ink-muted">{p.bio || '—'}</span>,
    },
  ],
};

export default function Palestrantes() {
  return <PessoasCrud config={config} />;
}
