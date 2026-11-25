import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';

export default function NaoEncontrada() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white">
      <EmptyState
        icone={Compass}
        titulo="Página não encontrada"
        descricao="O endereço acessado não existe ou foi movido."
        acao={
          <Link
            to="/"
            className="inline-flex h-10 items-center rounded-[10px] bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Voltar ao início
          </Link>
        }
      />
    </div>
  );
}
