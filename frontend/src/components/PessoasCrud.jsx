import { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import PageHeader from './ui/PageHeader';
import Card from './ui/Card';
import Button from './ui/Button';
import Input, { Textarea } from './ui/Input';
import Table from './ui/Table';
import Pagination from './ui/Pagination';
import Modal from './ui/Modal';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { useConfirm } from '../hooks/useConfirm';
import { useFormulario } from '../hooks/useFormulario';
import { toastErro, toastSucesso } from '../utils/notificacoes';
import { iniciais } from '../utils/formatacao';

export default function PessoasCrud({ config }) {
  const { titulo, singular, descricao, service, campos, regras, colunasExtras, filtroTexto } = config;
  const confirmar = useConfirm();

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('nome');
  const [busca, setBusca] = useState('');
  const [filtroExtra, setFiltroExtra] = useState('');
  const buscaDebounced = useDebounce(busca);
  const extraDebounced = useDebounce(filtroExtra);
  const [editando, setEditando] = useState(null);

  useEffect(() => setPage(1), [buscaDebounced, extraDebounced, sort]);

  const { dados, carregando, recarregar } = useApi(
    () => service.listar({ page, limit: 10, sort, nome: buscaDebounced, [filtroTexto.chave]: extraDebounced }),
    [page, sort, buscaDebounced, extraDebounced]
  );

  const excluir = async (item) => {
    const ok = await confirmar({
      titulo: `Excluir ${singular}`,
      mensagem: `Tem certeza que deseja excluir "${item.nome}"? Essa ação não pode ser desfeita.`,
      confirmarTexto: 'Excluir',
    });
    if (!ok) return;
    try {
      await service.remover(item._id);
      toastSucesso(`${singular[0].toUpperCase() + singular.slice(1)} excluído(a)`);
      if (dados?.dados.length === 1 && page > 1) setPage(page - 1);
      else recarregar();
    } catch (err) {
      toastErro(err);
    }
  };

  const alternarOrdem = (campo) => setSort((s) => (s === campo ? `-${campo}` : campo));
  const setaOrdem = (campo) => (sort === campo ? ' ↑' : sort === `-${campo}` ? ' ↓' : '');

  const colunas = [
    {
      chave: 'nome',
      titulo: (
        <button className="cursor-pointer uppercase" onClick={() => alternarOrdem('nome')}>
          Nome{setaOrdem('nome')}
        </button>
      ),
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">
            {iniciais(p.nome)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{p.nome}</p>
            <p className="truncate font-mono text-[11px] text-ink-subtle">{p.email}</p>
          </div>
        </div>
      ),
    },
    ...colunasExtras,
    {
      chave: 'acoes',
      titulo: <span className="sr-only">Ações</span>,
      className: 'text-right',
      render: (p) => (
        <div className="flex justify-end gap-1.5">
          <Button
            variante="fantasma"
            tamanho="icone"
            icone={Pencil}
            className="bg-surface text-ink-muted hover:bg-surface-hover hover:text-ink"
            onClick={() => setEditando(p)}
            aria-label={`Editar ${p.nome}`}
            title="Editar"
          />
          <Button
            variante="fantasma"
            tamanho="icone"
            icone={Trash2}
            className="bg-alpine-danger-soft text-alpine-danger hover:bg-alpine-danger hover:text-white"
            onClick={() => excluir(p)}
            aria-label={`Excluir ${p.nome}`}
            title="Excluir"
          />
        </div>
      ),
    },
  ];

  const isParticipantes = singular === 'participante';

  return (
    <>
      <PageHeader
        eyebrow={dados ? `Cadastro · ${String(dados.total).padStart(2, '0')} Registros` : 'Cadastro'}
        badge={
          isParticipantes ? (
            <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] font-semibold text-white uppercase">Super Admin</span>
          ) : null
        }
        titulo={titulo}
        descricao={descricao}
        acoes={
          <Button icone={Plus} onClick={() => setEditando({})}>
            Novo {singular}
          </Button>
        }
      />

      <Card semPadding>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-[1fr_1fr_auto]">
          <Input icone={Search} placeholder="Buscar por nome..." value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar por nome" />
          <Input
            placeholder={filtroTexto.placeholder}
            value={filtroExtra}
            onChange={(e) => setFiltroExtra(e.target.value)}
            aria-label={filtroTexto.placeholder}
          />
          <select
            className="h-11 rounded-[10px] border border-line-strong bg-white px-3.5 text-sm font-medium text-ink focus:border-brand-600 focus:ring-2 focus:ring-brand-100 focus:outline-none"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Ordenar por"
          >
            <option value="nome">Nome (A–Z)</option>
            <option value="-nome">Nome (Z–A)</option>
            <option value="-createdAt">Mais recentes</option>
            <option value="createdAt">Mais antigos</option>
          </select>
        </div>

        <Table
          colunas={colunas}
          dados={dados?.dados}
          carregando={carregando}
          vazio={busca || filtroExtra ? 'Nenhum resultado para os filtros informados' : `Nenhum ${singular} cadastrado`}
        />

        {dados && dados.total > 0 && (
          <div className="border-t border-line p-4">
            <Pagination {...dados} aoMudar={setPage} />
          </div>
        )}
      </Card>

      <PessoaFormModal
        aberto={editando !== null}
        item={editando}
        config={{ singular, service, campos, regras }}
        aoFechar={() => setEditando(null)}
        aoSalvar={() => {
          setEditando(null);
          recarregar();
        }}
      />
    </>
  );
}

function PessoaFormModal({ aberto, item, config, aoFechar, aoSalvar }) {
  const { singular, service, campos, regras } = config;
  const editando = !!item?._id;
  const vazio = Object.fromEntries(campos.map((c) => [c.nome, '']));
  const { setValores, campo, enviar, enviando } = useFormulario(vazio, regras);

  useEffect(() => {
    if (aberto) setValores(Object.fromEntries(campos.map((c) => [c.nome, item?.[c.nome] ?? ''])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, item]);

  const salvar = enviar(async (v) => {
    const payload = {};
    campos.forEach((c) => {
      const valor = String(v[c.nome] ?? '').trim();
      if (valor !== '' || (editando && !c.omitirVazio)) payload[c.nome] = valor;
    });
    try {
      if (editando) await service.atualizar(item._id, payload);
      else await service.criar(payload);
      toastSucesso(editando ? 'Alterações salvas' : `${singular[0].toUpperCase() + singular.slice(1)} cadastrado(a)`);
      aoSalvar();
    } catch (err) {
      toastErro(err);
      throw err;
    }
  });

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      eyebrow={editando ? 'Edição de Cadastro' : 'Novo Cadastro'}
      titulo={editando ? `Editar ${singular}` : `Novo ${singular}`}
      rodape={
        <>
          <Button variante="secundario" onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" form="form-pessoa" carregando={enviando}>
            Salvar
          </Button>
        </>
      }
    >
      <form id="form-pessoa" onSubmit={(e) => salvar(e).catch(() => {})} className="grid gap-4 sm:grid-cols-2" noValidate>
        {campos.map((c) => {
          const Comp = c.tipo === 'textarea' ? Textarea : Input;
          return (
            <Comp
              key={c.nome}
              label={c.label}
              obrigatorio={c.obrigatorio}
              placeholder={c.placeholder}
              type={c.tipo === 'textarea' ? undefined : c.tipo || 'text'}
              className={c.largo ? 'sm:col-span-2' : ''}
              {...campo(c.nome)}
            />
          );
        })}
      </form>
    </Modal>
  );
}
