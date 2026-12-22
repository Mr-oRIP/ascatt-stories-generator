import { Circle, X } from 'lucide-react';
import type { Match } from '../../types/story';
import { getResult } from '../../utils/results';

/** Stesso simbolo che comparirà nel post */
export function ResultIcon({ match }: { match: Match }) {
  switch (getResult(match)) {
    case 'win':
      return <Circle aria-label="Vinta" className="w-4 h-4 text-green-600 fill-green-600" />;
    case 'loss':
      return <X aria-label="Persa" className="w-5 h-5 text-red-600" strokeWidth={3.5} />;
    case 'draw':
      return <span className="text-[11px] font-bold text-amber-700">pari</span>;
    default:
      return <span aria-label="Punteggio mancante" className="text-sm font-black text-amber-600">?</span>;
  }
}
