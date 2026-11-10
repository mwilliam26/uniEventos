import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';

export default function NaoEncontrada() {
  return (
    <EmptyState
      icone={Compass}
      titulo="Página não encontrada"
      descricao="O endereço acessado não existe."
      acao={
        <Link to="/" className="text-sm font-medium text-brand-600 hover:text-brand-700">
          Ir para o dashboard
        </Link>
      }
    />
  );
}
