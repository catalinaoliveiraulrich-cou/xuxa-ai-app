type WorkflowCardProps = {
  title: string;
  description: string;
};

export function WorkflowCard({ title, description }: WorkflowCardProps) {
  return (
    <article className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_20px_60px_-52px_rgba(15,23,42,0.45)]">
      <div className="mb-3 h-1.5 w-16 rounded-full bg-linear-to-r from-cyan-500 to-blue-500" />
      <h3 className="text-base font-semibold text-slate-950">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </article>
  );
}
