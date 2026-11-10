import toast from 'react-hot-toast';

/** Mostra o erro da API em um toast, incluindo os detalhes de validação. */
export function toastErro(err) {
  const detalhes = err?.detalhes || [];
  toast.error(
    <div className="text-sm">
      <p className="font-medium">{err?.message || 'Ocorreu um erro'}</p>
      {detalhes.length > 0 && (
        <ul className="mt-1 list-disc pl-4 text-slate-600">
          {detalhes.slice(0, 5).map((d, i) => (
            <li key={i}>
              {d.campo && d.campo !== '(corpo)' ? <strong>{d.campo}: </strong> : null}
              {d.mensagem}
            </li>
          ))}
        </ul>
      )}
    </div>,
    { duration: err?.status === 409 ? 6000 : 5000 }
  );
}

export const toastSucesso = (mensagem) => toast.success(mensagem);
