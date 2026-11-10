import { useEffect, useState } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input, { Select, Textarea } from './ui/Input';
import { useFormulario } from '../hooks/useFormulario';
import { eventosService } from '../services/eventosService';
import { palestrantesService } from '../services/palestrantesService';
import { CATEGORIAS, STATUS_EVENTO, opcoes } from '../utils/constantes';
import { deInputDataHora, paraInputDataHora } from '../utils/formatacao';
import { inteiroMinimo, minimo, obrigatorio } from '../utils/validacao';
import { toastErro, toastSucesso } from '../utils/notificacoes';

const REGRAS = {
  titulo: [obrigatorio('Informe o título'), minimo(3)],
  data: [obrigatorio('Informe a data e o horário')],
  vagas: [obrigatorio('Informe o número de vagas'), inteiroMinimo(1)],
};

function valoresDe(evento) {
  return {
    titulo: evento?.titulo || '',
    descricao: evento?.descricao || '',
    data: paraInputDataHora(evento?.data),
    local: evento?.local || '',
    vagas: evento?.vagas ?? '',
    categoria: evento?.categoria || 'palestra',
    status: evento?.status || 'aberto',
    palestrantes: (evento?.palestrantes || []).map((p) => (typeof p === 'string' ? p : p._id)),
  };
}

/** Modal de criação/edição de evento. "evento" nulo = criação. */
export default function EventoFormModal({ aberto, evento, aoFechar, aoSalvar }) {
  const editando = !!evento?._id;
  const { valores, setValores, campo, alterar, enviar, enviando } = useFormulario(valoresDe(evento), REGRAS);
  const [palestrantes, setPalestrantes] = useState([]);

  useEffect(() => {
    if (!aberto) return;
    setValores(valoresDe(evento));
    palestrantesService
      .listar({ limit: 100, sort: 'nome' })
      .then((r) => setPalestrantes(r.dados))
      .catch(toastErro);
  }, [aberto, evento, setValores]);

  const alternarPalestrante = (id) =>
    alterar('palestrantes', valores.palestrantes.includes(id) ? valores.palestrantes.filter((p) => p !== id) : [...valores.palestrantes, id]);

  const salvar = enviar(async (v) => {
    const payload = {
      titulo: v.titulo.trim(),
      descricao: v.descricao.trim(),
      data: deInputDataHora(v.data),
      local: v.local.trim(),
      vagas: Number(v.vagas),
      categoria: v.categoria,
      status: v.status,
      palestrantes: v.palestrantes,
    };
    try {
      const salvo = editando ? await eventosService.atualizar(evento._id, payload) : await eventosService.criar(payload);
      toastSucesso(editando ? 'Evento atualizado' : 'Evento criado');
      aoSalvar?.(salvo);
    } catch (err) {
      toastErro(err);
      throw err;
    }
  });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo={editando ? 'Editar evento' : 'Novo evento'}
      tamanho="lg"
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" form="form-evento" carregando={enviando}>
            {editando ? 'Salvar alterações' : 'Criar evento'}
          </Button>
        </>
      }
    >
      <form id="form-evento" onSubmit={(e) => salvar(e).catch(() => {})} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Input label="Título" obrigatorio className="sm:col-span-2" placeholder="Ex.: Workshop de Docker" {...campo('titulo')} />
        <Textarea label="Descrição" className="sm:col-span-2" placeholder="Sobre o que é o evento?" {...campo('descricao')} />
        <Input label="Data e horário" type="datetime-local" obrigatorio {...campo('data')} />
        <Input label="Local" placeholder="Ex.: Auditório Central" {...campo('local')} />
        <Input label="Vagas" type="number" min={1} obrigatorio {...campo('vagas')} />
        <Select label="Categoria" opcoes={opcoes(CATEGORIAS)} {...campo('categoria')} />
        <Select label="Status" opcoes={opcoes(STATUS_EVENTO)} {...campo('status')} />

        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-sm font-medium text-slate-700">Palestrantes</legend>
          {palestrantes.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhum palestrante cadastrado.</p>
          ) : (
            <div className="grid max-h-44 gap-1 overflow-y-auto rounded-lg border border-slate-200 p-2 sm:grid-cols-2">
              {palestrantes.map((p) => (
                <label key={p._id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-slate-50">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 accent-brand-600"
                    checked={valores.palestrantes.includes(p._id)}
                    onChange={() => alternarPalestrante(p._id)}
                  />
                  <span className="truncate">
                    {p.nome}
                    {p.area && <span className="text-slate-400"> · {p.area}</span>}
                  </span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
      </form>
    </Modal>
  );
}
