import { useState } from 'react'
import { exercicio } from '../data/exercicios'
import { descreverCorrida, diaDoPrograma, etapaCorrida, semanaDoPrograma, type Dia } from '../data/programa'
import { salvar } from '../lib/banco'
import { DIAS, diaSemana, porExtenso, somarDias } from '../lib/datas'
import { useHoje, usePerfil, useRegistros } from '../lib/uso'

const PASSOS_MOBILIDADE = ['Gato e camelo, 8 vezes', 'Círculos de quadril e ombro, 10 por lado', 'Balanço de perna, 10 por lado', 'Agachamento livre lento, 8 vezes']
const ALONGAR = ['Posterior da coxa: perna esticada, incline o quadril', 'Flexor do quadril: ajoelhado, quadril à frente', 'Panturrilha na parede', 'Peito no batente da porta', 'Rotação da coluna deitado de lado']

export function Hoje() {
  const h = useHoje(), perfil = usePerfil()
  const feitos = useRegistros('exercicio') ?? [], corridas = useRegistros('corrida') ?? []
  const semana = semanaDoPrograma(h, perfil), dia = diaDoPrograma(h, perfil)
  const nFeitos = (d: string) => feitos.filter(r => r.data === d && r.dados.series.length).length
  return (
    <>
      <header className="topo">
        <p>{DIAS[diaSemana(h)]}, {porExtenso(h)}</p>
        <h1>{dia.titulo}</h1>
        <p>{dia.semana >= 1 ? `Semana ${dia.semana} de 24 · ` : ''}{dia.fase}</p>
      </header>
      <ol className="tira" aria-label="Semana">
        {semana.map(d => (
          <li key={d.data}><a href={`#/treino/${d.data}`} aria-current={d.data === h ? 'date' : undefined} className={nFeitos(d.data) || corridas.some(c => c.data === d.data) ? 'feito' : ''} aria-label={`${DIAS[diaSemana(d.data)]}: ${d.titulo}`}>
            <span>{DIAS[diaSemana(d.data)][0]}</span><b>{+d.data.slice(8)}</b></a></li>
        ))}
      </ol>
      <ConteudoDia dia={dia} />
      <p className="nota">Amanhã: {diaDoPrograma(somarDias(h, 1), perfil).titulo}</p>
    </>
  )
}

export function ConteudoDia({ dia }: { dia: Dia }) {
  const feitos = (useRegistros('exercicio') ?? []).filter(r => r.data === dia.data)
  const forca = dia.itens.length > 0
  return (
    <>
      {dia.aviso && <p className="aviso">{dia.aviso}</p>}
      {dia.corrida && <Corrida dia={dia} />}
      {forca && (
        <section>
          <div className="linha"><h2>Treino</h2><span>{dia.itens.reduce((s, i) => s + i.series, 0)} séries</span></div>
          <ul className="lista">
            {dia.itens.map(i => {
              const x = exercicio(i.id), n = feitos.find(r => r.id === `ex:${dia.data}:${i.original}`)?.dados.series.length ?? 0
              return <li key={i.original}><a href={`#/exercicio/${i.id}`}>{x.nome}</a><span className={n >= i.series ? 'ok' : ''}>{n ? `${n} de ${i.series}` : `${i.series} × ${x.faixa[0] === x.faixa[1] ? x.faixa[0] : x.faixa.join('–')}${x.unidade === 'seg' ? ' s' : ''}${x.porLado ? ' por lado' : ''}`}</span></li>
            })}
          </ul>
          <a className="botao" href={`#/fazer/${dia.data}`}>{feitos.length ? 'Continuar treino' : 'Começar treino'}</a>
        </section>
      )}
      <details><summary>Aquecimento, 5 a 8 min</summary><ul>{PASSOS_MOBILIDADE.map(p => <li key={p}>{p}</li>)}</ul></details>
      <details open={dia.sessao === 'descanso'}><summary>Alongamento, 10 a 15 min</summary><p>Depois do treino ou à noite. 2 vezes de 45 a 60 s por lado, sem dor.</p><ul>{ALONGAR.map(p => <li key={p}>{p}</li>)}</ul></details>
    </>
  )
}

function Corrida({ dia }: { dia: Dia }) {
  const todas = useRegistros('corrida') ?? []
  const id = `corrida:${dia.data}`, feita = todas.find(r => r.id === id)
  const etapa = etapaCorrida(todas.map(r => ({ data: r.data, ...r.dados })), dia.data)
  const [f, setF] = useState({ minutos: '', km: '', esforco: '5' })
  const num = (s: string) => Number(s.replace(',', '.'))
  const valido = num(f.minutos) > 0 && num(f.km || '0') >= 0
  return (
    <section>
      <div className="linha"><h2>{dia.corrida === 'leve' ? 'Corrida leve' : 'Corrida principal'}</h2></div>
      <p>{descreverCorrida(etapa, dia.corrida!)}. Antes, 5 min andando. O ritmo certo é aquele em que você consegue conversar.</p>
      {feita ? <p className="ok">Feita: {feita.dados.minutos} min{feita.dados.km ? `, ${feita.dados.km.toLocaleString('pt-BR')} km` : ''}, esforço {feita.dados.esforco} de 10.{' '}
        <button className="texto" onClick={() => salvar('corrida', id, dia.data, feita.dados, true)}>Desfazer</button></p> : (
        <form className="campos" onSubmit={e => { e.preventDefault(); if (valido) salvar('corrida', id, dia.data, { tipo: dia.corrida!, minutos: num(f.minutos), km: num(f.km || '0'), esforco: +f.esforco }) }}>
          <label>Minutos<input inputMode="decimal" value={f.minutos} onChange={e => setF({ ...f, minutos: e.target.value })} /></label>
          <label>Km<input inputMode="decimal" value={f.km} onChange={e => setF({ ...f, km: e.target.value })} /></label>
          <label>Esforço, 1 a 10<select value={f.esforco} onChange={e => setF({ ...f, esforco: e.target.value })}>{Array.from({ length: 10 }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label>
          <button disabled={!valido}>Salvar corrida</button>
        </form>
      )}
    </section>
  )
}
