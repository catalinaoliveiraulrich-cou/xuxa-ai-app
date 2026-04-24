import type { Role } from "@/data/catalog";

type RoleSelectorProps = {
  label: string;
  description: string;
  value: Role;
  options: { value: Role; label: string }[];
  onChange: (value: Role) => void;
};

export function RoleSelector({
  label,
  description,
  value,
  options,
  onChange,
}: RoleSelectorProps) {
  return (
    <section className="rounded-[30px] border border-white/70 bg-white/78 p-6 shadow-[0_36px_120px_-72px_rgba(15,23,42,0.65)] backdrop-blur-xl">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-700">
            {label}
          </span>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-200 ${
                isActive
                  ? "border-slate-900 bg-slate-950 text-white shadow-[0_18px_45px_-24px_rgba(15,23,42,0.75)]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
