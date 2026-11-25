import { useRef } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ScanQrCode, Users } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import EventoFormModal from '../../components/EventoFormModal';
import { useAuth } from '../../hooks/useAuth';

const PASSOS = [
  { icone: LayoutDashboard, texto: 'Você ganha o painel do organizador para gerenciar esse evento.' },
  { icone: Users, texto: 'Acompanha as inscrições, as vagas e a lista de inscritos.' },
  { icone: ScanQrCode, texto: 'Faz o check-in dos participantes pelo QR code do ingresso.' },
];

/**
 * Criação do primeiro evento (/criar-evento).
 * Usuário comum ainda não tem painel: ao salvar o primeiro evento ele vira
 * organizador desse evento e é levado para gerenciá-lo.
 */
export default function CriarEvento() {
  const { isOrganizador, recarregarUsuario } = useAuth();
  const navigate = useNavigate();
  // Evita que o redirecionamento abaixo dispare enquanto o primeiro evento é salvo
  const acabouDeCriar = useRef(false);

  // Quem já organiza cria eventos direto no painel
  if (isOrganizador && !acabouDeCriar.current) return <Navigate to="/painel/eventos?novo=1" replace />;

  const aoSalvar = async (evento) => {
    acabouDeCriar.current = true;
    await recarregarUsuario(); // agora a pessoa organiza 1 evento: libera "Meus eventos"
    navigate(`/painel/eventos/${evento._id}`, { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Organizar um evento"
        titulo="Crie seu evento"
        descricao="Preencha os dados abaixo. O evento é publicado no catálogo e as pessoas já podem se inscrever."
      />

      <ul className="mb-6 grid gap-3 sm:grid-cols-3">
        {PASSOS.map(({ icone: Icone, texto }) => (
          <li key={texto} className="flex gap-3 rounded-2xl border border-line bg-white p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-50 text-brand-600">
              <Icone size={18} />
            </span>
            <p className="text-[13px] font-medium text-ink-muted">{texto}</p>
          </li>
        ))}
      </ul>

      <EventoFormModal embutido aoSalvar={aoSalvar} aoFechar={() => navigate('/')} />
    </div>
  );
}
