import { useEffect, useRef, useState } from 'react'
import { alternativas, exercicio } from '../data/exercicios'
import { diaDoPrograma, versaoCurta, type Item } from '../data/programa'
import { salvar } from '../lib/banco'
import { sugestao, type Serie } from '../lib/progressao'
import { mudarPerfil, usePerfil, useRegistros } from '../lib/uso'

export function Fazer({ data }: { data: string }) {
  const perfil = usePerfil(), dia = diaDoPrograma(data, perfil)
  const [curta, setCurta] = useState(false)
  const [descanso, setDescanso] = useState<{ fim: number; total: number } | null>(null)
  const itens = curta ? versaoCurta(dia.itens) : dia.itens
  // a tela fica acesa durante o treino, quando o navegador permite
  useEffect(() => {
    let t: WakeLockSentinel | undefined, vivo = true
    const pedir = () => { if (document.visibilityState === 'visible') navigator.wakeLock?.request('screen').then(x => { if (vivo) t = x; else x.release() }).catch(() => {}) }
    pedir(); document.addEventListener('visibilitychange', pedir)
    return () => { vivo = false; t?.release(); document.removeEventListener('visibilitychange', pedir) }
  }, [])
  return (
    <>
      <header className="topo"><a href="#/">Voltar</a><h1>{dia.titulo}</h1></header>
      <label className="marcar"><input type="checkbox" checked={curta} onChange={e => setCurta(e.target.checked)} /> Tenho pouco tempo hoje</label>
      {itens.map(i => <Exercicio key={i.original} item={i} data={data} aoDescansar={s => setDescanso({ fim: Date.now() + s * 1000, total: s })} />)}
      <p className="nota">Cada série é salva quando você toca em Concluir.</p>
      <a className="botao" href="#/">Terminar</a>
      {descanso && <Descanso key={descanso.fim} {...descanso} fechar={() => setDescanso(null)} />}
    </>
  )
}

function Exercicio({ item, data, aoDescansar }: { item: Item; data: string; aoDescansar: (s: number) => void }) {
  const x = exercicio(item.id), id = `ex:${data}:${item.original}`
  const todos = useRegistros('exercicio'), perfil = usePerfil()
  const [painel, setPainel] = useState<'' | 'trocar' | 'dor'>(''), [nota, setNota] = useState('')
  const [rasc, setRasc] = useState<Record<number, Partial<Record<keyof Serie, string>>>>({})
  if (!todos) return null
  const feitas = todos.find(r => r.id === id)?.dados.series ?? []
  const ultima = todos.filter(r => r.data < data && r.dados.exercicio === item.id && r.dados.series.length).at(-1)?.dados.series
  const n = Math.max(item.series, feitas.length)
  const valor = (k: number, c: keyof Serie) => {
    if (rasc[k]?.[c] != null) return rasc[k][c]!
    const s = feitas[k] ?? feitas.at(-1) ?? ultima?.[Math.min(k, ultima.length - 1)]
    return s ? String(s[c]).replace('.', ',') : c === 'reps' ? String(x.faixa[0]) : c === 'carga' ? '0' : '2'
  }
  const gravar = async (k: number) => {
    const num = (c: keyof Serie) => Math.max(0, Number(valor(k, c).replace(',', '.')) || 0)
    const novas = [...feitas]; novas[k] = { reps: num('reps'), carga: x.carga ? num('carga') : 0, reserva: x.salto ? 0 : num('reserva') }
    const nova = k >= feitas.length
    await salvar('exercicio', id, data, { exercicio: item.id, series: novas })
    setRasc(({ [k]: _, ...r }) => r)
    if (nova && k < n - 1) aoDescansar(x.descanso)
  }
  const campo = (k: number, c: keyof Serie, rotulo: string) => (
    <input inputMode="decimal" aria-label={`${rotulo}, série ${k + 1}`} value={valor(k, c)} onFocus={e => e.target.select()}
      onChange={e => setRasc({ ...rasc, [k]: { ...rasc[k], [c]: e.target.value } })} />
  )
  return (
    <section className="exercicio">
      <div className="linha"><h2><a href={`#/exercicio/${x.id}`}>{x.nome}</a></h2><span>{x.porLado ? 'por lado' : ''}</span></div>
      <p>{sugestao(x, ultima)}</p>
      <table>
        <thead><tr><th>Série</th><th>{x.unidade === 'seg' ? 'Seg.' : 'Reps'}</th>{x.carga && <th>Kg</th>}{!x.salto && <th>Sobraram</th>}<th /></tr></thead>
        <tbody>
          {Array.from({ length: n }, (_, k) => {
            const feita = k < feitas.length, mudou = !!rasc[k]
            return <tr key={k} className={feita ? 'feita' : ''}>
              <td>{k + 1}</td><td>{campo(k, 'reps', x.unidade === 'seg' ? 'Segundos' : 'Repetições')}</td>{x.carga && <td>{campo(k, 'carga', 'Quilos')}</td>}{!x.salto && <td>{campo(k, 'reserva', 'Repetições que sobraram')}</td>}
              <td><button disabled={k > feitas.length || (feita && !mudou)} onClick={() => gravar(k)}>{feita ? (mudou ? 'Salvar' : 'Feita') : 'Concluir'}</button></td></tr>
          })}
        </tbody>
      </table>
      <div className="acoes">
        <button className="texto" aria-expanded={painel === 'trocar'} onClick={() => setPainel(painel === 'trocar' ? '' : 'trocar')}>Trocar exercício</button>
        <button className="texto" aria-expanded={painel === 'dor'} onClick={() => setPainel(painel === 'dor' ? '' : 'dor')}>Senti dor</button>
        {feitas.length > 0 && <button className="texto" onClick={() => salvar('exercicio', id, data, { exercicio: item.id, series: feitas.slice(0, -1) }, feitas.length === 1)}>Desfazer última</button>}
      </div>
      {painel === 'dor' && <div className="painel">
        <p>Pare este exercício agora. Desconforto de músculo cansado é normal; dor na articulação, aguda ou com formigamento não é. Se continuar ou voltar, procure um profissional.</p>
        <label>Onde e como doeu<input value={nota} onChange={e => setNota(e.target.value)} /></label>
        <button onClick={async () => { await salvar('dor', `dor:${data}:${item.id}`, data, { exercicio: item.id, nota }); setNota(''); setPainel('trocar') }}>Registrar e ver outras opções</button>
      </div>}
      {painel === 'trocar' && <div className="painel">
        <p>{feitas.length ? 'Você já registrou séries aqui hoje. Desfaça antes de trocar.' : 'A troca vale também para as próximas semanas.'}</p>
        {!feitas.length && [...(item.id !== item.original ? [exercicio(item.original)] : []), ...alternativas(item.id).filter(a => a.id !== item.original)].map(a =>
          <button key={a.id} className="opcao" onClick={() => { const { [item.original]: _, ...t } = perfil.trocas; mudarPerfil({ trocas: a.id === item.original ? t : { ...t, [item.original]: a.id } }); setPainel('') }}>
            <b>{a.nome}</b><span>{a.id === x.facil ? 'mais fácil' : a.id === x.dificil ? 'mais difícil' : a.equipamento}</span></button>)}
      </div>}
    </section>
  )
}

function Descanso({ fim, total, fechar }: { fim: number; total: number; fechar: () => void }) {
  const [resta, setResta] = useState(total), avisou = useRef(false)
  useEffect(() => {
    const i = setInterval(() => {
      const r = Math.ceil((fim - Date.now()) / 1000); setResta(r)
      if (r <= 0 && !avisou.current) {
        avisou.current = true; navigator.vibrate?.(300)
        try { const a = new AudioContext(), o = a.createOscillator(), g = a.createGain(); g.gain.value = 0.15; o.frequency.value = 660; o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.35); o.onended = () => a.close() } catch { /* sem som */ }
      }
      if (r < -8) fechar()
    }, 250)
    return () => clearInterval(i)
  }, [])
  return <div className="descanso" role="timer">
    <span>{resta > 0 ? 'Descanso' : 'Próxima série'}</span><b>{Math.floor(Math.max(0, resta) / 60)}:{String(Math.max(0, resta) % 60).padStart(2, '0')}</b>
    <button onClick={fechar}>{resta > 0 ? 'Pular' : 'Fechar'}</button>
  </div>
}
