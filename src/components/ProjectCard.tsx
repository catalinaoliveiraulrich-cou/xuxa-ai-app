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
    <article className="group rounded-[26px] border border-white/80 bg-white/92 p-5 shadow-[0_30px_90px_-68px_rgba(15,23,42,0.7)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_38px_110px_-68px_rgba(15,23,42,0.85)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-700">
            {badge}
          </span>
          <h3 className="mt-3 text-lg font-semibold tracking-tight text-slate-950">{title}</h3>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {meta}
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
      <div className="mt-5 flex flex-wrap gap-3">{actions}</div>
    </article>
  );
}
