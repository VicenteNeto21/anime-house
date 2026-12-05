import type { ReactNode, SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
}

export default function SelectField({
  label,
  icon,
  children,
  className = '',
  id,
  ...props
}: SelectFieldProps) {
  const selectId = id || `select-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={selectId}
        className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1"
      >
        {label}
      </label>
      <div className="relative group">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors">
            {icon}
          </span>
        )}
        <select
          id={selectId}
          className={`w-full bg-slate-900 border border-white/10 hover:border-white/20 focus:border-blue-500 rounded-xl py-2.5 pr-9 text-xs font-bold text-white focus:outline-none transition-colors appearance-none cursor-pointer ${
            icon ? 'pl-10' : 'pl-3.5'
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none w-4 h-4 text-slate-400 group-hover:text-white transition-colors absolute right-3 top-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
}
