export default function PageHeader({ titulo, descricao, acoes, voltar, eyebrow, badge }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {voltar}
        {(eyebrow || badge) && (
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            {eyebrow && <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-brand-600 uppercase">{eyebrow}</p>}
            {badge}
          </div>
        )}
        <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-[28px] sm:leading-[34px]">{titulo}</h1>
        {descricao && <p className="mt-1 text-sm text-ink-muted">{descricao}</p>}
      </div>
      {acoes && <div className="flex flex-wrap items-center gap-2.5">{acoes}</div>}
    </div>
  );
}
