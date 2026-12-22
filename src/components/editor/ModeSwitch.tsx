import type { ImageMode } from '../../types/story';

const OPTIONS: Array<{ value: ImageMode; label: string; detail: string }> = [
  { value: 'story', label: 'STORIA', detail: 'prima delle partite • 9:16' },
  { value: 'post', label: 'POST', detail: 'risultati • 4:5' },
];

/** Sceglie quali immagini creare: le partite sono le stesse */
export function ModeSwitch({ mode, onModeChange }: { mode: ImageMode; onModeChange: (mode: ImageMode) => void }) {
  return (
    <div className="grid grid-cols-2 bg-slate-200 p-1 rounded-xl">
      {OPTIONS.map(({ value, label, detail }) => (
        <button
          key={value}
          type="button"
          aria-pressed={mode === value}
          onClick={() => onModeChange(value)}
          className={`py-2 rounded-lg cursor-pointer transition ${
            mode === value ? 'bg-[#071f46] text-[#00e676] shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span className="block text-sm font-black tracking-wide">{label}</span>
          <span className={`block text-[11px] font-medium ${mode === value ? 'text-slate-300' : ''}`}>{detail}</span>
        </button>
      ))}
    </div>
  );
}
