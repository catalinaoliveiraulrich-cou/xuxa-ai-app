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
      className="min-h-[136px] rounded-[24px] border border-slate-200/85 bg-white/92 px-4 py-3.5 text-[15px] leading-6 text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] outline-none transition duration-200 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
    />
  );
}
