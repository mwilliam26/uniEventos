import PessoasCrud from '../components/PessoasCrud';
import { participantesService } from '../services/participantesService';
import { email, minimo, obrigatorio, telefone } from '../utils/validacao';

const config = {
  titulo: 'Participantes',
  singular: 'participante',
  descricao: 'Alunos e público inscrito nos eventos',
  service: participantesService,
  filtroTexto: { chave: 'curso', placeholder: 'Filtrar por curso...' },
  campos: [
    { nome: 'nome', label: 'Nome', obrigatorio: true, largo: true, placeholder: 'Nome completo' },
    { nome: 'email', label: 'E-mail', obrigatorio: true, tipo: 'email', placeholder: 'nome@aluno.uni.edu.br' },
    { nome: 'telefone', label: 'Telefone', tipo: 'tel', placeholder: '(11) 99999-9999', omitirVazio: true },
    { nome: 'curso', label: 'Curso', largo: true, placeholder: 'Ex.: Sistemas de Informação' },
  ],
  regras: {
    nome: [obrigatorio('Informe o nome'), minimo(2)],
    email: [obrigatorio('Informe o e-mail'), email()],
    telefone: [telefone()],
  },
  colunasExtras: [
    { chave: 'curso', titulo: 'Curso', className: 'hidden md:table-cell', render: (p) => p.curso || '—' },
    { chave: 'telefone', titulo: 'Telefone', className: 'hidden lg:table-cell whitespace-nowrap font-mono text-xs', render: (p) => p.telefone || '—' },
  ],
};

export default function Participantes() {
  return <PessoasCrud config={config} />;
}
