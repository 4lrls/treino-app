import type { Musculo } from '../data/musculos'
import { anteriorData, posteriorData } from './geometriaMapa'

const DE: Record<string, Musculo[]> = {
  CHEST: ['peito'], OBLIQUES: ['obliquos'], ABS: ['abdomen'], BICEPS: ['biceps'], TRICEPS: ['triceps'], NECK: ['pescoco', 'trapezio'],
  FRONT_DELTOIDS: ['ombroFrente', 'ombroLado'], BACK_DELTOIDS: ['ombroTras', 'ombroLado'], ABDUCTORS: ['adutor'], ADDUCTOR: ['adutor'],
  QUADRICEPS: ['quadriceps'], CALVES: ['panturrilha'], LEFT_SOLEUS: ['panturrilha'], RIGHT_SOLEUS: ['panturrilha'], FOREARM: ['antebraco'],
  TRAPEZIUS: ['trapezio'], UPPER_BACK: ['costas'], LOWER_BACK: ['lombar'], GLUTEAL: ['gluteo'], HAMSTRING: ['posterior'],
}
export function Mapa({ principais, secundarios }: { principais: Musculo[]; secundarios: Musculo[] }) {
  const classe = (m: string) => {
    const l = DE[m] ?? []
    return l.some(x => principais.includes(x)) ? 'm1' : l.some(x => secundarios.includes(x)) ? 'm2' : 'm0'
  }
  return (
    <div className="mapa" aria-hidden="true">
      {[anteriorData, posteriorData].map((lado, i) => (
        <svg key={i} viewBox="0 0 1000 2200">
          {lado.flatMap((d, k) => d.svgPoints.map((p, n) => <polygon key={`${k}-${n}`} points={p} className={classe(d.muscle)} />))}
        </svg>
      ))}
    </div>
  )
}
