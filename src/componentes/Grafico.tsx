import { useId, useRef, useState } from 'react'
import { diasEntre, porExtenso } from '../lib/datas'

export interface Ponto { data: string; valor: number }
const L = 640, A = 230, M = { t: 18, r: 58, b: 28, l: 44 }

/** Linha de uma série só, com cursor, toque, teclado e tabela. */
export function Grafico({ titulo, pontos, un, casas = 1, linha }: { titulo: string; pontos: Ponto[]; un: string; casas?: number; linha?: Ponto[] }) {
  const [i, setI] = useState<number | null>(null), svg = useRef<SVGSVGElement>(null), id = useId()
  const f = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: casas }), u = un ? ` ${un}` : ''
  if (pontos.length < 2) return <figure className="grafico"><figcaption>{titulo}</figcaption><p className="nota">{pontos.length ? `Primeiro registro: ${f(pontos[0].valor)}${u}. O gráfico aparece a partir do segundo.` : 'Ainda sem registros.'}</p></figure>
  const vals = [...pontos, ...(linha ?? [])].map(p => p.valor), min0 = Math.min(...vals), max0 = Math.max(...vals), folga = (max0 - min0) * 0.15 || Math.max(1, max0 * 0.02)
  const bruto = (max0 - min0 + 2 * folga) / 3, pot = 10 ** Math.floor(Math.log10(bruto)), passo = [1, 2, 5, 10].map(k => k * pot).find(k => k >= bruto)!
  const min = Math.floor((min0 - folga) / passo) * passo, max = Math.ceil((max0 + folga) / passo) * passo
  const dias = Math.max(1, diasEntre(pontos[0].data, pontos.at(-1)!.data))
  const x = (d: string) => M.l + (Math.min(dias, Math.max(0, diasEntre(pontos[0].data, d))) / dias) * (L - M.l - M.r), y = (v: number) => A - M.b - ((v - min) / (max - min)) * (A - M.t - M.b)
  const cam = (ps: Ponto[]) => ps.map((p, k) => `${k ? 'L' : 'M'}${x(p.data).toFixed(1)},${y(p.valor).toFixed(1)}`).join('')
  const mover = (cx: number) => { const r = svg.current!.getBoundingClientRect(), px = ((cx - r.left) / r.width) * L; let m = 0; pontos.forEach((p, k) => { if (Math.abs(x(p.data) - px) < Math.abs(x(pontos[m].data) - px)) m = k }); setI(m) }
  const marcas = Array.from({ length: Math.round((max - min) / passo) + 1 }, (_, k) => min + k * passo), fim = (linha?.length ? linha : pontos).at(-1)!, p = i == null ? null : pontos[i]
  return (
    <figure className="grafico">
      <figcaption>{titulo}</figcaption>
      <p className="leitura" aria-live="polite">{p ? <><b>{f(p.valor)}{u}</b> em {porExtenso(p.data)}</> : <>De {f(pontos[0].valor)} para <b>{f(pontos.at(-1)!.valor)}{u}</b></>}</p>
      <svg ref={svg} viewBox={`0 0 ${L} ${A}`} role="img" aria-labelledby={id} tabIndex={0} onPointerMove={e => mover(e.clientX)} onPointerDown={e => mover(e.clientX)} onPointerLeave={() => setI(null)} onBlur={() => setI(null)}
        onKeyDown={e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); setI(Math.min(pontos.length - 1, Math.max(0, (i ?? (d > 0 ? -1 : pontos.length)) + d))) } }}>
        <title id={id}>{titulo}: de {f(pontos[0].valor)} para {f(pontos.at(-1)!.valor)}{u}</title>
        {marcas.map(m => <g key={m}><line className="grade" x1={M.l} x2={L - M.r} y1={y(m)} y2={y(m)} /><text x={M.l - 8} y={y(m) + 5} textAnchor="end">{m.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</text></g>)}
        <text x={M.l} y={A - 6}>{porExtenso(pontos[0].data)}</text><text x={L - M.r} y={A - 6} textAnchor="end">{porExtenso(pontos.at(-1)!.data)}</text>
        {linha?.length ? <><g className="fraco">{pontos.map(q => <circle key={q.data} cx={x(q.data)} cy={y(q.valor)} r="4" />)}</g><path d={cam(linha)} /></> : <path d={cam(pontos)} />}
        <circle className="ponto" cx={x(fim.data)} cy={y(fim.valor)} r="5" />
        {!p && <text className="fim" x={x(fim.data) + 10} y={y(fim.valor) + 5}>{f(fim.valor)}</text>}
        {p && <><line className="cursor" x1={x(p.data)} x2={x(p.data)} y1={M.t} y2={A - M.b} /><circle className="ponto" cx={x(p.data)} cy={y(p.valor)} r="6" /></>}
      </svg>
      {linha?.length ? <p className="nota">Pontos: cada pesagem. Linha: média da semana.</p> : null}
      <details><summary>Ver em tabela</summary><table><tbody>{[...pontos].reverse().map(q => <tr key={q.data}><td>{porExtenso(q.data)}</td><td>{f(q.valor)}{u}</td></tr>)}</tbody></table></details>
    </figure>
  )
}
