type WorkflowCardProps = {
  badgeLabel?: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionLoadingLabel?: string;
  actionLoading?: boolean;
  onAction?: () => void;
};

export function WorkflowCard({
  badgeLabel,
  title,
  description,
  actionLabel,
  actionLoadingLabel,
  actionLoading,
  onAction,
}: WorkflowCardProps) {
  return (
    <article className="group relative rounded-[26px] border border-white/80 bg-white/90 p-5 shadow-[0_30px_90px_-68px_rgba(15,23,42,0.7)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_38px_110px_-68px_rgba(15,23,42,0.85)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="h-1.5 w-20 rounded-full bg-linear-to-r from-cyan-500 via-sky-500 to-blue-500" />
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          {badgeLabel || "AI Flow"}
        </span>
      </div>
      <h3 className="text-lg font-semibold tracking-tight text-slate-950">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          disabled={actionLoading}
          className="relative z-10 mt-5 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700 disabled:cursor-wait disabled:border-cyan-200 disabled:bg-cyan-50 disabled:text-cyan-700 disabled:opacity-80"
        >
          {actionLoading ? actionLoadingLabel || actionLabel : actionLabel}
        </button>
      ) : null}
    </article>
  );
}
