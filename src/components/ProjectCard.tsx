import type { ReactNode } from "react";

type ProjectCardProps = {
  badge: string;
  title: string;
  meta: string;
  description: string;
  actions: ReactNode;
};

export function ProjectCard({
  badge,
  title,
  meta,
  description,
  actions,
}: ProjectCardProps) {
  return (
    <article className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-52px_rgba(15,23,42,0.45)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-700">
            {badge}
          </span>
          <h3 className="mt-3 text-lg font-semibold text-slate-950">{title}</h3>
        </div>
        <span className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
          {meta}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
      <div className="mt-5 flex flex-wrap gap-3">{actions}</div>
    </article>
  );
}
