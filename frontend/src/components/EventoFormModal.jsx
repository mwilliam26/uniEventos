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

/**
 * Formulário de criação/edição de evento. "evento" nulo = criação.
 * embutido = true: mostra o formulário na própria página (ex.: /criar-evento), sem modal.
 */
export default function EventoFormModal({ aberto, evento, aoFechar, aoSalvar, embutido = false }) {
  const editando = !!evento?._id;
  const { valores, setValores, campo, alterar, enviar, enviando } = useFormulario(valoresDe(evento), REGRAS);
  const [palestrantes, setPalestrantes] = useState([]);

  useEffect(() => {
    if (!aberto && !embutido) return;
    setValores(valoresDe(evento));
    palestrantesService
      .listar({ limit: 100, sort: 'nome' })
      .then((r) => setPalestrantes(r.dados))
      .catch(toastErro);
  }, [aberto, embutido, evento, setValores]);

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

  const botoes = (
    <>
      <Button variante="secundario" onClick={aoFechar}>
        Cancelar
      </Button>
      <Button type="submit" form="form-evento" carregando={enviando}>
        {editando ? 'Salvar alterações' : 'Criar evento'}
      </Button>
    </>
  );

  const formulario = (
      <form id="form-evento" onSubmit={(e) => salvar(e).catch(() => {})} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Input label="Título" obrigatorio className="sm:col-span-2" placeholder="Ex.: Workshop de Docker" {...campo('titulo')} />
        <Textarea label="Descrição" className="sm:col-span-2" placeholder="Sobre o que é o evento?" {...campo('descricao')} />
        <Input label="Data e horário" type="datetime-local" obrigatorio {...campo('data')} />
        <Input label="Local" placeholder="Ex.: Auditório Central" {...campo('local')} />
        <Input label="Vagas" type="number" min={1} obrigatorio {...campo('vagas')} />
        <Select label="Categoria" opcoes={opcoes(CATEGORIAS)} {...campo('categoria')} />
        <Select label="Status" opcoes={opcoes(STATUS_EVENTO)} className="sm:col-span-2" {...campo('status')} />

        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-[13px] font-semibold text-ink">Palestrantes vinculados</legend>
          {palestrantes.length === 0 ? (
            <p className="rounded-[10px] border border-line bg-surface p-3 text-sm text-ink-muted">
              {embutido
                ? 'Você ainda não tem palestrantes. Depois de criar o evento, cadastre-os no seu painel e vincule ao evento.'
                : 'Nenhum palestrante cadastrado.'}
            </p>
          ) : (
            <div className="grid max-h-48 gap-2 overflow-y-auto rounded-[10px] border border-line bg-surface p-3 sm:grid-cols-2">
              {palestrantes.map((p) => {
                const marcado = valores.palestrantes.includes(p._id);
                return (
                  <label
                    key={p._id}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-[13px] transition-colors ${
                      marcado ? 'border-brand-200 bg-brand-50 font-semibold text-ink' : 'border-line bg-white font-medium text-ink-muted hover:border-line-strong'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded accent-brand-600"
                      checked={marcado}
                      onChange={() => alternarPalestrante(p._id)}
                    />
                    <span className="truncate">
                      {p.nome}
                      {p.area && <span className="font-normal text-ink-subtle"> · {p.area}</span>}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </fieldset>
      </form>
  );

  if (embutido) {
    return (
      <div className="rounded-2xl border border-line bg-white p-5 sm:p-7">
        {formulario}
        <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">{botoes}</div>
      </div>
    );
  }

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      eyebrow="Publicação no Catálogo"
      titulo={editando ? 'Editar evento acadêmico' : 'Novo evento acadêmico'}
      tamanho="lg"
      rodape={botoes}
    >
      {formulario}
    </Modal>
  );
}
