import type { Language } from "@/data/catalog";

type LanguageSelectorProps = {
  label: string;
  value: Language;
  options: { value: Language; label: string }[];
  onChange: (value: Language) => void;
};

export function LanguageSelector({
  label,
  value,
  options,
  onChange,
}: LanguageSelectorProps) {
  return (
    <label className="flex min-w-[240px] flex-col gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as Language)}
        className="rounded-2xl border border-white/70 bg-white/90 px-4 py-3 text-sm font-medium text-slate-900 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.55)] outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
