import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Grafico } from '../componentes/Grafico'
import { exercicio } from '../data/exercicios'
import { banco, salvar, type Dados } from '../lib/banco'
import { forca, MEDIDAS, pesoSemanal, type Medida } from '../lib/coach'
import { porExtenso, somarDias } from '../lib/datas'
import { numero, useHistorico, useHoje } from '../lib/uso'

const COMO: Partial<Record<Medida, string>> = { braco: 'contraído, na parte mais grossa', cintura: 'na altura do umbigo, sem encolher', peito: 'na linha dos mamilos', dedosChao: 'cm que faltam com as pernas retas; 0 se encostar', flexoes: 'até perder a técnica' }

export function Evolucao() {
  const h = useHoje(), d = useHistorico(), [ex, setEx] = useState(''), [med, setMed] = useState<Medida>('braco')
  if (!d) return null
  const peso = d.peso.map(p => ({ data: p.data, valor: p.dados.kg })), linha = pesoSemanal(d.peso, somarDias(h, 7)).map(s => ({ data: somarDias(s.semana, 3), valor: s.kg }))
  const f = forca(d.exercicio), id = ex || [...f].sort((a, b) => b[1].length - a[1].length)[0]?.[0]
  const temCarga = id && d.exercicio.some(r => r.dados.exercicio === id && r.dados.series.some(s => s.carga > 0))
  const melhor = (id ? d.exercicio.filter(r => r.dados.exercicio === id && r.dados.series.length) : []).map(r => ({ data: r.data, valor: Math.max(...r.dados.series.map(s => (temCarga ? s.carga : s.reps))) }))
  const corridas = [...d.corrida].map(c => ({ data: c.data, valor: c.dados.km })).filter(c => c.valor > 0)
  return (
    <>
      <header className="topo"><h1>Evolução</h1></header>
      <Peso data={h} atual={d.peso.find(p => p.data === h)?.dados.kg} ultimo={peso.at(-1)?.valor} />
      <Grafico titulo="Peso" pontos={peso} un="kg" linha={linha.length > 1 ? linha : undefined} />
      <BemEstar data={h} atual={d.bemestar.find(p => p.data === h)?.dados} />
      <h2>Medidas</h2>
      <Medidas data={h} todas={d.medidas} />
      <label className="filtro">Ver gráfico de<select value={med} onChange={e => setMed(e.target.value as Medida)}>{Object.entries(MEDIDAS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      <Grafico key={med} titulo={MEDIDAS[med]} pontos={d.medidas.filter(m => m.dados[med] != null).map(m => ({ data: m.data, valor: m.dados[med]! }))} un={med === 'flexoes' ? '' : 'cm'} />
      <h2>Força</h2>
      {id ? <><label className="filtro">Exercício<select value={id} onChange={e => setEx(e.target.value)}>{[...f.keys()].map(k => <option key={k} value={k}>{exercicio(k).nome}</option>)}</select></label>
        <Grafico key={id} titulo={temCarga ? 'Maior carga do dia' : exercicio(id).unidade === 'seg' ? 'Maior tempo do dia' : 'Mais repetições em uma série'} pontos={melhor} un={temCarga ? 'kg' : exercicio(id).unidade === 'seg' ? 's' : ''} /></> : <p className="nota">Aparece depois do primeiro treino registrado.</p>}
      <h2>Corrida</h2>
      <Grafico titulo="Distância" pontos={corridas} un="km" />
      <Fotos data={h} />
    </>
  )
}

function Peso({ data, atual, ultimo }: { data: string; atual?: number; ultimo?: number }) {
  const [v, setV] = useState(''), kg = numero(v), ok = kg >= 30 && kg <= 250
  return <form className="campos" onSubmit={e => { e.preventDefault(); if (ok) { salvar('peso', `peso:${data}`, data, { kg }); setV('') } }}>
    <label className="dois">Peso de hoje, em jejum (kg)<input inputMode="decimal" value={v} placeholder={(atual ?? ultimo)?.toLocaleString('pt-BR') ?? ''} onChange={e => setV(e.target.value)} /></label>
    <button className="um" disabled={!ok}>{atual ? 'Corrigir' : 'Salvar'}</button></form>
}
function BemEstar({ data, atual }: { data: string; atual?: Dados['bemestar'] }) {
  const [sono, setSono] = useState(''), [disp, setDisp] = useState<number | null>(null)
  const s = sono ? numero(sono) : atual?.sono, d = disp ?? atual?.disposicao, ok = s != null && s > 0 && s <= 16 && d != null
  return <form onSubmit={e => { e.preventDefault(); if (ok) { salvar('bemestar', `bemestar:${data}`, data, { sono: s, disposicao: d }); setSono(''); setDisp(null) } }}>
    <h2>Como você está hoje</h2>
    <div className="campos"><label>Horas de sono<input inputMode="decimal" value={sono} placeholder={atual?.sono.toLocaleString('pt-BR')} onChange={e => setSono(e.target.value)} /></label>
      <label className="dois">Disposição<select value={d ?? ''} onChange={e => setDisp(+e.target.value)}><option value="" disabled>Escolha</option>{['1, exausto', '2, cansado', '3, normal', '4, bem', '5, ótimo'].map((t, i) => <option key={t} value={i + 1}>{t}</option>)}</select></label>
      <button disabled={!ok || (!sono && disp == null)}>{atual ? 'Corrigir' : 'Salvar'}</button></div></form>
}
function Medidas({ data, todas }: { data: string; todas: { data: string; dados: Dados['medidas'] }[] }) {
  const [v, setV] = useState<Partial<Record<Medida, string>>>({}), hoje = todas.find(m => m.data === data)?.dados, ks = Object.keys(MEDIDAS) as Medida[]
  const novos = Object.fromEntries(ks.filter(k => v[k]?.trim()).map(k => [k, numero(v[k]!)])) as Dados['medidas'], ok = Object.keys(novos).length > 0 && Object.values(novos).every(x => x! >= 0 && x! < 250)
  return <details><summary>Anotar medidas</summary><p>A cada 2 semanas, no mesmo horário e sempre do mesmo lado. Preencha só as que mediu.</p>
    <form className="medidas" onSubmit={e => { e.preventDefault(); if (ok) { salvar('medidas', `medidas:${data}`, data, { ...hoje, ...novos }); setV({}) } }}>
      {ks.map(k => <label key={k}>{MEDIDAS[k]}{k === 'flexoes' ? '' : ' (cm)'}{COMO[k] && <small>{COMO[k]}</small>}<input inputMode="decimal" value={v[k] ?? ''} placeholder={(hoje?.[k] ?? todas.filter(m => m.dados[k] != null).at(-1)?.dados[k])?.toLocaleString('pt-BR')} onChange={e => setV({ ...v, [k]: e.target.value })} /></label>)}
      <button disabled={!ok}>Salvar medidas</button></form></details>
}

function Fotos({ data }: { data: string }) {
  const fotos = useLiveQuery(() => banco.fotos.orderBy('data').toArray()) ?? [], [apagar, setApagar] = useState<number | null>(null), [erro, setErro] = useState('')
  const guardar = async (f?: File) => {
    if (!f) return
    try {
      setErro('')
      const b = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k
      c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height); b.close()
      const imagem = await new Promise<Blob | null>(r => c.toBlob(r, 'image/jpeg', 0.85)); if (!imagem) throw 0
      await banco.fotos.add({ data, imagem })
    } catch { setErro('Não consegui abrir essa foto. Tente outra, em JPG ou PNG.') }
  }
  return <section><h2>Fotos</h2><p>Uma por mês, na mesma luz e posição. Ficam só neste aparelho e não vão para o GitHub.</p>
    <label className="arquivo">Adicionar foto<input type="file" accept="image/*" onChange={e => { guardar(e.target.files?.[0]); e.target.value = '' }} /></label>{erro && <p className="aviso">{erro}</p>}
    <div className="fotos">{fotos.map(f => <figure key={f.id}><Foto b={f.imagem} alt={`Foto de ${porExtenso(f.data)}`} /><figcaption>{porExtenso(f.data)} <button className="texto" onClick={() => (apagar === f.id ? banco.fotos.delete(f.id) : setApagar(f.id))}>{apagar === f.id ? 'Confirmar' : 'Apagar'}</button></figcaption></figure>)}</div></section>
}
function Foto({ b, alt }: { b: Blob; alt: string }) {
  const [u, setU] = useState(''); useEffect(() => { const x = URL.createObjectURL(b); setU(x); return () => URL.revokeObjectURL(x) }, [b])
  return u ? <img src={u} alt={alt} /> : null
}
