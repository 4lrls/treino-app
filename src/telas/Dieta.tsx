import { useState } from 'react'
import { ALIMENTO, ALIMENTOS, PRONTAS, type Tipo } from '../data/alimentos'
import { salvar } from '../lib/banco'
import { diasEntre } from '../lib/datas'
import { somar } from '../lib/nutricao'
import { novoId, numero, useHoje, useMetas, useRegistros } from '../lib/uso'
import { INICIO } from '../data/programa'

const n = (x: number) => Math.round(x).toLocaleString('pt-BR')
const TIPOS: Record<Tipo, string> = { cafe: 'Café da manhã', almoco: 'Almoço ou jantar', lanche: 'Lanche' }

export function Agua({ data }: { data: string }) {
  const m = useMetas(data), r = (useRegistros('agua') ?? []).filter(a => a.data === data), ml = r.reduce((s, a) => s + a.dados.ml, 0), meta = m?.agua ?? 2250, ult = [...r].sort((a, b) => a.atualizado - b.atualizado).at(-1)
  return (
    <section>
      <div className="linha"><h2>Água</h2><span>{(ml / 1000).toLocaleString('pt-BR')} de {(meta / 1000).toLocaleString('pt-BR')} L</span></div>
      <Barra v={ml} meta={meta} nome="Água" />
      <div className="acoes">{[250, 500].map(x => <button key={x} onClick={() => salvar('agua', novoId('agua', data), data, { ml: x })}>+ {x} ml</button>)}{ult && <button className="texto" onClick={() => salvar('agua', ult.id, data, ult.dados, true)}>Desfazer</button>}</div>
    </section>
  )
}
const Barra = ({ v, meta, nome }: { v: number; meta: number; nome: string }) => <div className="barra" role="meter" aria-label={nome} aria-valuemin={0} aria-valuemax={meta} aria-valuenow={Math.min(meta, Math.round(v))}><i style={{ width: `${Math.min(100, (v / meta) * 100)}%` }} /></div>

export function Dieta() {
  const h = useHoje(), m = useMetas(h), ref = (useRegistros('refeicao') ?? []).filter(r => r.data === h).sort((a, b) => a.id.localeCompare(b.id))
  const [tipo, setTipo] = useState<Tipo | 'montar'>('cafe'), [busca, setBusca] = useState(''), [prato, setPrato] = useState<[number, string][]>([]), [editando, setEditando] = useState<string | null>(null)
  const t = somar(ref.flatMap(r => r.dados.itens)), dias = diasEntre(INICIO, h)
  const sem = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const achados = busca.trim() ? ALIMENTOS.filter(a => sem(a.nome).includes(sem(busca.trim())) && !prato.some(p => p[0] === a.id)).slice(0, 8) : []
  const itens = prato.map(([id, g]) => [id, Math.max(0, numero(g) || 0)] as [number, number]).filter(x => x[1] > 0), sp = somar(itens)
  const guardar = async () => { const antiga = ref.find(r => r.id === editando); await salvar('refeicao', editando ?? novoId('refeicao', h), h, { nome: antiga?.dados.nome ?? 'Refeição montada', itens }); setPrato([]); setEditando(null) }
  return (
    <>
      <header className="topo"><h1>Dieta</h1></header>
      {m ? <section>
        <div className="grande"><b>{n(t.kcal)}</b><span>de {n(m.kcal)} kcal hoje</span></div>
        <Barra v={t.kcal} meta={m.kcal} nome="Calorias" />
        <ul className="macros">{([['Proteína', t.prot, m.prot], ['Carboidrato', t.carb, m.carb], ['Gordura', t.gord, m.gord]] as const).map(([k, v, meta]) => <li key={k}><span>{k}</span><b>{n(v)} de {meta} g</b><Barra v={v} meta={meta} nome={k} /></li>)}</ul>
        <p className="nota">Meta para {m.kg.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg. Proteína entre {m.protFaixa[0]} e {m.protFaixa[1]} g já está bom.</p>
      </section> : <p className="aviso">Para calcular suas metas, preencha altura, idade e peso em <a href="#/ajustes">Ajustes</a>.</p>}
      {dias < 14 && <p className="aviso">{dias < 7 ? 'Primeiros dias: faça 3 refeições, sem se preocupar em bater a meta.' : 'Nesta semana, passe para 4 refeições.'} Subir aos poucos evita desconforto.</p>}
      {ref.length > 0 && <section><h2>Hoje</h2><ul className="lista">{ref.map(r => { const s = somar(r.dados.itens); return <li key={r.id}><button className="nome" onClick={() => { setEditando(r.id); setPrato(r.dados.itens.map(([a, g]) => [a, String(g)])); setTipo('montar') }}>{r.dados.nome}<small>{r.dados.itens.map(([a, g]) => `${ALIMENTO.get(a)?.nome ?? 'Alimento'} ${n(g)} g`).join(', ')}</small></button><span>{n(s.kcal)} kcal<br />{n(s.prot)} g prot.</span><button className="texto" aria-label={`Remover ${r.dados.nome}`} onClick={() => salvar('refeicao', r.id, h, r.dados, true)}>Remover</button></li> })}</ul><p className="nota">Toque na refeição para mudar as quantidades.</p></section>}
      <section>
        <h2>{editando ? 'Mudar refeição' : 'Adicionar'}</h2>
        {!editando && <div className="abas">{([...Object.entries(TIPOS), ['montar', 'Montar']] as [Tipo | 'montar', string][]).map(([k, nome]) => <button key={k} aria-pressed={tipo === k} onClick={() => setTipo(k)}>{nome}</button>)}</div>}
        {tipo !== 'montar' ? <ul className="lista">{PRONTAS.filter(p => p.tipo === tipo).map(p => { const s = somar(p.itens); return <li key={p.nome}><div className="nome">{p.nome}<small>{p.itens.map(([a, g]) => `${ALIMENTO.get(a)!.nome} ${g} g`).join(', ')}</small></div><span>{n(s.kcal)} kcal<br />{n(s.prot)} g prot.</span><button aria-label={`Comi ${p.nome}`} onClick={() => salvar('refeicao', novoId('refeicao', h), h, { nome: p.nome, itens: p.itens })}>Comi</button></li> })}</ul> : (
          <div className="painel">
            {prato.map(([id, g], k) => { const a = ALIMENTO.get(id); return <label key={id} className="item"><span>{a?.nome}<small>{a?.medida}: {a?.gramas} g</small></span><input inputMode="decimal" aria-label={`Gramas de ${a?.nome}`} value={g} onChange={e => setPrato(prato.map((x, j) => (j === k ? [id, e.target.value] : x)))} /><button className="texto" onClick={e => { e.preventDefault(); setPrato(prato.filter((_, j) => j !== k)) }}>Tirar</button></label> })}
            <label>Procurar alimento<input type="search" value={busca} onChange={e => setBusca(e.target.value)} placeholder="arroz, ovo, banana…" /></label>
            {busca.trim() && !achados.length && <p className="nota">Nada encontrado. Use o alimento mais parecido.</p>}
            {achados.map(a => <button key={a.id} className="opcao" onClick={() => { setPrato([...prato, [a.id, String(a.gramas)]]); setBusca('') }}><b>{a.nome}</b><span>{a.kcal} kcal e {a.prot.toLocaleString('pt-BR')} g prot. em 100 g</span></button>)}
            {itens.length > 0 && <><p>{n(sp.kcal)} kcal, {n(sp.prot)} g de proteína</p><button onClick={guardar}>Salvar refeição</button></>}
            {editando && <button className="texto" onClick={() => { setEditando(null); setPrato([]) }}>Cancelar</button>}
          </div>)}
      </section>
      <Agua data={h} />
      <p className="nota">Valores aproximados da tabela TACO, da Unicamp. Pese a comida pronta, menos o macarrão, que está cru.</p>
    </>
  )
}
