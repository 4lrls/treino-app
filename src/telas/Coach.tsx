import { useState } from 'react'
import { exercicio } from '../data/exercicios'
import { diaDoPrograma } from '../data/programa'
import { balanco, conselhos, resumo, type Conselho } from '../lib/coach'
import { diasEntre, segundaDaSemana } from '../lib/datas'
import { mudarPerfil, useHistorico, useHoje, usePerfil } from '../lib/uso'

export function useConselhos() {
  const h = useHoje(), d = useHistorico(), perfil = usePerfil()
  return d ? conselhos(d, h, perfil, diaDoPrograma(h).semana) : undefined
}
export function Coach() {
  const h = useHoje(), d = useHistorico(), perfil = usePerfil(), cs = useConselhos(), dia = diaDoPrograma(h, perfil), [msg, setMsg] = useState(''), [texto, setTexto] = useState('')
  if (!d || !cs) return null
  const aplicar = async (a: NonNullable<Conselho['acao']>) => {
    if (a.tipo === 'kcal') await mudarPerfil({ ajusteKcal: (perfil.ajusteKcal ?? 0) + a.valor, ajusteEm: h })
    else if (a.tipo === 'leve') await mudarPerfil({ semanaLeve: a.semana })
    else await mudarPerfil({ extras: { ...perfil.extras, [a.exercicio]: (perfil.extras?.[a.exercicio] ?? 0) + 1 }, extrasEm: h })
    setMsg('Pronto, já está valendo.')
  }
  const seg = segundaDaSemana(h), naSemana = new Set(d.exercicio.filter(r => r.data >= seg && r.data <= h && r.dados.series.length).map(r => r.data)).size, corr = d.corrida.filter(r => r.data >= seg && r.data <= h).length
  const { linhas, melhores } = balanco(d, h), n = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
  const primeiro = d.exercicio.find(r => r.dados.series.length)?.data, semanas = primeiro ? Math.floor(diasEntre(primeiro, h) / 7) : 0
  return (
    <>
      <header className="topo"><h1>Coach</h1><p>Nada muda no plano sem você tocar no botão.</p></header>
      {msg && <p className="ok" role="status">{msg}</p>}
      {cs.map(c => <section key={c.id} className="conselho"><h2>{c.titulo}</h2><p>{c.motivo}</p>{c.acao && <button onClick={() => aplicar(c.acao!)}>{c.acao.rotulo}</button>}</section>)}
      {!cs.length && <p>Nada a mudar por enquanto. Continue registrando.</p>}
      {(perfil.ajusteKcal || Object.keys(perfil.extras ?? {}).length > 0 || perfil.semanaLeve === seg) && <section><h2>Ajustes em uso</h2><ul className="lista">
        {!!perfil.ajusteKcal && <li><div className="nome">{perfil.ajusteKcal > 0 ? '+' : ''}{perfil.ajusteKcal} kcal por dia</div><button className="texto" onClick={() => mudarPerfil({ ajusteKcal: 0, ajusteEm: h })}>Zerar</button></li>}
        {Object.entries(perfil.extras ?? {}).map(([k, v]) => <li key={k}><div className="nome">+{v} série em {exercicio(k).nome}</div><button className="texto" onClick={() => { const { [k]: _, ...r } = perfil.extras!; mudarPerfil({ extras: r }) }}>Tirar</button></li>)}
        {perfil.semanaLeve === seg && <li><div className="nome">Esta semana está leve</div><button className="texto" onClick={() => mudarPerfil({ semanaLeve: '' })}>Desfazer</button></li>}</ul></section>}
      <section><h2>Esta semana</h2><p>{naSemana} {naSemana === 1 ? 'treino' : 'treinos'} de força e {corr} {corr === 1 ? 'corrida' : 'corridas'}.</p></section>
      <section><h2>Últimos 28 dias</h2>
        {linhas.length + melhores.length ? <ul className="lista">{linhas.map(l => <li key={l.nome}><div className="nome">{l.nome}</div><span>{n(l.antes)} para {n(l.agora)} {l.un}</span></li>)}{melhores.slice(0, 6).map(m => <li key={m.id}><div className="nome">{exercicio(m.id).nome}</div><span>{m.pct >= 0 ? '+' : ''}{n(m.pct)}% de desempenho</span></li>)}</ul> : <p className="nota">Preciso de pelo menos dois registros de cada coisa para comparar.</p>}</section>
      <section><h2>Como seu corpo responde</h2><p>{semanas < 8 ? `Ainda é cedo: são ${semanas} de 8 semanas de treino registradas. ` : 'Já dá para olhar a tendência acima. '}Nenhum app mede genética. O que mostra sua resposta é força, medidas e peso andando juntos por 8 a 12 semanas.</p></section>
      <section><h2>Análise com o Claude</h2><p>Copie o resumo e cole em uma conversa com o Claude. Ele inclui seu peso, medidas, treinos e dores anotadas.</p>
        <button onClick={async () => { const t = resumo(d, h, perfil, cs, dia.fase); try { await navigator.clipboard.writeText(t); setMsg('Resumo copiado.'); setTexto('') } catch { setTexto(t) } }}>Copiar resumo</button>{msg === 'Resumo copiado.' && <p className="ok">Resumo copiado.</p>}
        {texto && <textarea readOnly rows={10} value={texto} onFocus={e => e.target.select()} />}</section>
    </>
  )
}
