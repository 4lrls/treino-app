import { useState } from 'react'
import { MUSCULOS, type Musculo } from '../data/musculos'
import { diaDoPrograma, FIM, INICIO, semanaDoPrograma, volume } from '../data/programa'
import { DIAS, diaSemana, porExtenso, segundaDaSemana, somarDias } from '../lib/datas'
import { useHoje, usePerfil } from '../lib/uso'
import { ConteudoDia } from './Hoje'

export function Programa() {
  const h = useHoje(), perfil = usePerfil(), [seg, setSeg] = useState(segundaDaSemana(h))
  const dias = semanaDoPrograma(seg, perfil), d = dias[0], v = volume(dias.flatMap(x => x.itens))
  const linhas = Object.entries(v).sort((a, b) => b[1] - a[1]) as [Musculo, number][]
  return (
    <>
      <header className="topo"><h1>Programa</h1><p>{d.semana >= 1 && d.semana <= 24 ? `Semana ${d.semana} de 24 · ` : ''}{d.fase}{d.leve ? ' · semana leve' : ''}</p></header>
      <div className="linha navegar"><button disabled={seg <= somarDias(INICIO, -7)} onClick={() => setSeg(somarDias(seg, -7))}>Anterior</button><span>{porExtenso(seg)} a {porExtenso(somarDias(seg, 6))}</span><button disabled={seg > somarDias(FIM, -7)} onClick={() => setSeg(somarDias(seg, 7))}>Próxima</button></div>
      <ul className="lista">{dias.map(x => <li key={x.data} className={x.data === h ? 'atual' : ''}><a href={`#/treino/${x.data}`}>{x.titulo}</a><span>{DIAS[diaSemana(x.data)]}</span></li>)}</ul>
      <h2>Séries por músculo na semana</h2>
      <ul className="barras">{linhas.map(([m, n]) => <li key={m}><span>{MUSCULOS[m]}</span><i style={{ width: `${(n / 18) * 100}%` }} /><b>{n.toLocaleString('pt-BR')}</b></li>)}</ul>
      <p className="nota">Músculo principal conta 1 série; o que ajuda conta meia.</p>
    </>
  )
}
export function DiaTela({ data }: { data: string }) {
  const dia = diaDoPrograma(data, usePerfil())
  return <><header className="topo"><button className="texto" onClick={() => history.back()}>Voltar</button><h1>{dia.titulo}</h1><p>{DIAS[diaSemana(data)]}, {porExtenso(data)}</p></header><ConteudoDia dia={dia} /></>
}
