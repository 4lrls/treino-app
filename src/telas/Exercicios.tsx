import { lazy, Suspense, useState } from 'react'
import { Mapa } from '../componentes/Mapa'
import { EXERCICIOS, exercicio, POR_ID } from '../data/exercicios'
import { MOB_POR_ID, MOBILIDADE } from '../data/mobilidade'
import { MUSCULOS, type Musculo } from '../data/musculos'

const Palco = lazy(() => import('../personagem/Palco'))

export function Exercicios() {
  const [m, setM] = useState<Musculo | ''>('')
  const lista = EXERCICIOS.filter(x => !m || x.principais.includes(m) || x.secundarios.includes(m)).sort((a, b) => +b.principais.includes(m as Musculo) - +a.principais.includes(m as Musculo))
  return (
    <>
      <header className="topo"><h1>Exercícios</h1></header>
      <label className="filtro">Músculo<select value={m} onChange={e => setM(e.target.value as Musculo)}><option value="">Todos</option>{Object.entries(MUSCULOS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <ul className="lista">{lista.map(x => <li key={x.id}><a href={`#/exercicio/${x.id}`}>{x.nome}</a><span>{x.principais.map(p => MUSCULOS[p]).join(', ')}</span></li>)}</ul>
      {!m && (['aquecimento', 'alongamento'] as const).map(t => <section key={t}><h2>{t === 'aquecimento' ? 'Aquecimento' : 'Alongamento'}</h2><ul className="lista">{MOBILIDADE.filter(x => x.tipo === t).map(x => <li key={x.id}><a href={`#/exercicio/${x.id}`}>{x.nome}</a><span>{x.dose}</span></li>)}</ul></section>)}
    </>
  )
}

export function Detalhe({ id }: { id: string }) {
  const mob = MOB_POR_ID.get(id)
  if (mob) return <>
    <header className="topo"><button className="texto" onClick={() => history.back()}>Voltar</button><h1>{mob.nome}</h1><p>{mob.dose}</p></header>
    <Suspense fallback={<div className="palco"><div className="cena" /></div>}><Palco key={id} id={id} nome={mob.nome} principais={mob.musculos} secundarios={[]} /></Suspense>
    <p><i className="c1 bola" />{mob.tipo === 'alongamento' ? 'Alonga' : 'Prepara'}: {mob.musculos.map(p => MUSCULOS[p]).join(', ')}</p>
    <h2>Como fazer</h2><ol className="passos">{mob.passos.map(p => <li key={p}>{p}</li>)}</ol><h2>Erros comuns</h2><ul>{mob.erros.map(p => <li key={p}>{p}</li>)}</ul></>
  if (!POR_ID.has(id)) return <><header className="topo"><h1>Exercício não encontrado</h1></header><a href="#/exercicios">Ver todos</a></>
  const x = exercicio(id)
  return (
    <>
      <header className="topo"><button className="texto" onClick={() => history.back()}>Voltar</button><h1>{x.nome}</h1><p>{x.equipamento}</p></header>
      <Suspense fallback={<div className="palco"><div className="cena" /></div>}><Palco key={id} id={id} nome={x.nome} principais={x.principais} secundarios={x.secundarios} /></Suspense>
      <div className="musculos">
        <Mapa principais={x.principais} secundarios={x.secundarios} />
        <dl><dt><i className="c1" />Principal</dt><dd>{x.principais.map(p => MUSCULOS[p]).join(', ')}</dd>
          {x.secundarios.length > 0 && <><dt><i className="c2" />Também trabalha</dt><dd>{x.secundarios.map(p => MUSCULOS[p]).join(', ')}</dd></>}</dl>
      </div>
      <h2>Como fazer</h2><ol className="passos">{x.passos.map(p => <li key={p}>{p}</li>)}</ol>
      <h2>Erros comuns</h2><ul>{x.erros.map(p => <li key={p}>{p}</li>)}</ul>
      {(x.facil || x.dificil) && <ul className="lista">{x.facil && <li><a href={`#/exercicio/${x.facil}`}>{exercicio(x.facil).nome}</a><span>mais fácil</span></li>}{x.dificil && <li><a href={`#/exercicio/${x.dificil}`}>{exercicio(x.dificil).nome}</a><span>mais difícil</span></li>}</ul>}
      <a className="botao claro" target="_blank" rel="noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent('como fazer ' + x.nome)}`}>Buscar vídeo real no YouTube</a>
    </>
  )
}
