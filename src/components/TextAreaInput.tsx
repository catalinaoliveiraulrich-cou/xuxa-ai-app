type TextAreaInputProps = {
  id: string;
  name: string;
  value: string;
  placeholder: string;
  rows?: number;
  onChange: (value: string) => void;
};

export function TextAreaInput({
  id,
  name,
  value,
  placeholder,
  rows = 4,
  onChange,
}: TextAreaInputProps) {
  return (
    <textarea
      id={id}
      name={name}
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="min-h-[120px] rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
    />
  );
}
