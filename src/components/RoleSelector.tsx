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
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_-52px_rgba(15,23,42,0.4)]">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-slate-950">{label}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-slate-950 text-white shadow-lg shadow-slate-900/15"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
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
