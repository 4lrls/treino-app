import { useEffect, useRef, useState } from 'react'
import { diaDoPrograma, etapaCorrida, segmentos } from '../data/programa'
import { salvar } from '../lib/banco'
import { bip, prepararSom } from '../lib/som'
import { numero, usePerfil, useRegistros, useTelaAcesa } from '../lib/uso'

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
/** guarda o andamento para a corrida continuar se o app for fechado */
const CH = 'treino-corrida'
interface Andamento { data: string; etapa: number; inicio: number | null; antes: number }

export function Correr({ data }: { data: string }) {
  const perfil = usePerfil(), reg = useRegistros('corrida'), tipo = diaDoPrograma(data, perfil).corrida ?? 'principal'
  useTelaAcesa()
  const [a, setA] = useState<Andamento | null>(() => { try { const x = JSON.parse(localStorage.getItem(CH) ?? 'null') as Andamento | null; return x?.data === data ? x : null } catch { return null } })
  const [, tique] = useState(0), [fim, setFim] = useState(false), [f, setF] = useState({ km: '', esforco: '5' }), ultimo = useRef(-1)
  useEffect(() => { a ? localStorage.setItem(CH, JSON.stringify(a)) : localStorage.removeItem(CH) }, [a])
  useEffect(() => { const i = setInterval(() => tique(x => x + 1), 250); return () => clearInterval(i) }, [])
  const etapa = a?.etapa ?? etapaCorrida((reg ?? []).map(r => ({ data: r.data, ...r.dados })), data)
  const seg = segmentos(etapa, tipo), total = seg.reduce((s, x) => s + x.seg, 0), passou = a ? a.antes + (a.inicio ? (Date.now() - a.inicio) / 1000 : 0) : 0
  let i = 0, r = passou; while (i < seg.length && r >= seg[i].seg) r -= seg[i++].seg
  const acabou = fim || (!!a && i >= seg.length)
  useEffect(() => { if (!a) { ultimo.current = -1; return } if (ultimo.current !== -1 && i !== ultimo.current && a.inicio) seg[i]?.tipo === 'correr' ? bip(2, 880) : bip(i >= seg.length ? 3 : 1, 520); ultimo.current = i }, [i, a])
  if (!reg) return null
  // conta só o tempo da parte principal, sem aquecer nem soltar
  const principal = Math.max(0, Math.min(passou, total - 180) - 300), minutos = Math.round(principal / 60)
  if (acabou) return <>
    <header className="topo"><h1>{i >= seg.length - 1 ? 'Corrida completa' : 'Corrida encerrada'}</h1><p>{minutos} min de parte principal</p></header>
    {i < seg.length - 1 && <p className="aviso">Você parou antes do fim. Marque o esforço com sinceridade: acima de 7, a próxima semana repete a etapa.</p>}
    <form className="campos" onSubmit={e => { e.preventDefault(); salvar('corrida', `corrida:${data}`, data, { tipo, minutos: Math.max(1, minutos), km: numero(f.km || '0') || 0, esforco: i < seg.length - 1 ? Math.max(8, +f.esforco) : +f.esforco }).then(() => { setA(null); location.hash = '#/' }) }}>
      <label>Km, se souber<input inputMode="decimal" value={f.km} onChange={e => setF({ ...f, km: e.target.value })} /></label>
      <label className="dois">Esforço, 1 a 10<select value={f.esforco} onChange={e => setF({ ...f, esforco: e.target.value })}>{Array.from({ length: 10 }, (_, k) => <option key={k}>{k + 1}</option>)}</select></label>
      <button>Salvar corrida</button></form>
    <button className="texto" onClick={() => { setA(null); location.hash = '#/' }}>Descartar</button></>
  const s = seg[i], prox = seg[i + 1]
  return <div className={`correr ${a ? s.tipo : ''}`}>
    <header className="topo"><a href="#/">Voltar</a><h1>{a ? s.nome : tipo === 'leve' ? 'Corrida leve' : 'Corrida principal'}</h1></header>
    <b className="relogio" role="timer">{mmss(a ? Math.ceil(s.seg - r) : total)}</b>
    <p>{a ? (prox ? `Depois: ${prox.nome.toLowerCase()}, ${mmss(prox.seg)}` : 'Última parte') : 'Tempo total, com 5 min de aquecimento'}</p>
    <div className="trilha" aria-hidden="true">{seg.map((x, k) => <i key={k} className={x.tipo} style={{ flexGrow: x.seg }}><u style={{ width: `${!a || k > i ? 0 : k < i ? 100 : (r / x.seg) * 100}%` }} /></i>)}</div>
    {!a ? <button className="botao" onClick={() => { prepararSom(); setA({ data, etapa, inicio: Date.now(), antes: 0 }) }}>Começar</button> : <div className="acoes">
      <button onClick={() => { prepararSom(); setA(a.inicio ? { ...a, inicio: null, antes: passou } : { ...a, inicio: Date.now() }) }}>{a.inicio ? 'Pausar' : 'Continuar'}</button>
      <button onClick={() => { const alvo = seg.slice(0, i + 1).reduce((q, x) => q + x.seg, 0); setA({ ...a, antes: alvo, inicio: a.inicio ? Date.now() : null }) }}>Pular parte</button>
      <button onClick={() => { setA({ ...a, inicio: null, antes: passou }); setFim(true) }}>Encerrar</button></div>}
    <p className="nota">Dois toques: corra. Um toque: ande. Deixe a tela ligada, porque com ela apagada o celular pode silenciar os avisos. O tempo continua certo.</p>
  </div>
}
