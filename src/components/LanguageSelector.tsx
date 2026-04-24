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
    <label className="flex min-w-[220px] flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as Language)}
        className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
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
