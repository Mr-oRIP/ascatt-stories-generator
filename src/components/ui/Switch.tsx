interface SwitchProps {
  /** Descrizione per chi usa un lettore di schermo */
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function Switch({ label, checked, onCheckedChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={`w-9 h-5 p-0.5 rounded-full shrink-0 cursor-pointer transition ${checked ? 'bg-green-600' : 'bg-slate-300'}`}
    >
      <span className={`block w-4 h-4 rounded-full bg-white transition ${checked ? 'translate-x-4' : ''}`} />
    </button>
  );
}
