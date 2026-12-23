import { exercicio } from '../data/exercicios'
import { MUSCULOS, type Musculo } from '../data/musculos'
import { diasEntre, segundaDaSemana, somarDias } from './datas'
import type { Dados } from './banco'
import type { Serie } from './progressao'

type R<K extends keyof Dados> = { data: string; dados: Dados[K] }
export interface Historico { peso: R<'peso'>[]; medidas: R<'medidas'>[]; exercicio: R<'exercicio'>[]; corrida: R<'corrida'>[]; dor: R<'dor'>[]; bemestar: R<'bemestar'>[]; refeicao: R<'refeicao'>[] }
export interface Conselho {
  id: string; titulo: string; motivo: string
  acao?: { rotulo: string; tipo: 'kcal'; valor: number } | { rotulo: string; tipo: 'leve'; semana: string } | { rotulo: string; tipo: 'extra'; exercicio: string }
}

const media = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length
const n1 = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
const n2 = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

/** Média de cada semana com 3 pesagens ou mais. A semana de `ate` só entra depois de terminar. */
export function pesoSemanal(peso: R<'peso'>[], ate: string) {
  const m = new Map<string, number[]>()
  for (const p of peso) { const s = segundaDaSemana(p.data); if (s < segundaDaSemana(ate)) m.set(s, [...(m.get(s) ?? []), p.dados.kg]) }
  return [...m].filter(([, v]) => v.length >= 3).sort(([a], [b]) => a.localeCompare(b)).map(([semana, v]) => ({ semana, kg: media(v), n: v.length }))
}
/** Variação em % por semana entre médias vizinhas, das mais antigas para as mais novas. */
export function ritmos(s: { semana: string; kg: number }[]) {
  return s.slice(1).map((x, i) => ({ semana: x.semana, pct: ((x.kg / s[i].kg - 1) * 100) / (diasEntre(s[i].semana, x.semana) / 7) }))
}
/** Nota de força da sessão: média das séries, somando repetições e carga. Só compara o mesmo exercício. */
export const nota = (s: Serie[]) => media(s.map(x => (x.carga > 0 ? x.carga * (1 + x.reps / 30) : x.reps)))
export function forca(ex: R<'exercicio'>[]) {
  const m = new Map<string, { data: string; nota: number }[]>()
  for (const r of [...ex].sort((a, b) => a.data.localeCompare(b.data)))
    if (r.dados.series.length && !exercicio(r.dados.exercicio).salto) m.set(r.dados.exercicio, [...(m.get(r.dados.exercicio) ?? []), { data: r.data, nota: nota(r.dados.series) }])
  return m
}

const PRIORIDADE: { musculo: Musculo; exercicio: string }[] = [{ musculo: 'biceps', exercicio: 'rosca-mochila' }, { musculo: 'triceps', exercicio: 'triceps-mochila' }]

export function conselhos(h: Historico, hoje: string, perfil: Pick<Dados['perfil'], 'ajusteEm' | 'semanaLeve' | 'extras' | 'extrasEm'>, semanaPrograma: number): Conselho[] {
  const out: Conselho[] = []
  const recente = <T extends { data: string }>(x: T[], dias: number) => x.filter(r => r.data <= hoje && diasEntre(r.data, hoje) < dias)

  // dor vem primeiro
  const dores = new Map<string, number>()
  for (const d of recente(h.dor, 14)) dores.set(d.dados.exercicio, (dores.get(d.dados.exercicio) ?? 0) + 1)
  for (const [id, n] of dores) out.push(n > 1
    ? { id: 'dor-' + id, titulo: `${exercicio(id).nome}: pare e procure um profissional`, motivo: `Você registrou dor ${n} vezes em 14 dias. Não volte a esse exercício antes de uma avaliação.` }
    : { id: 'dor-' + id, titulo: `${exercicio(id).nome}: troque por outro`, motivo: 'Você registrou dor nas últimas duas semanas. Use “Trocar exercício” no treino. Se voltar a doer, procure um profissional.' })

  // força caindo + pouca recuperação
  const f = forca(h.exercicio), caindo: string[] = [], subindo = new Set<string>()
  for (const [id, s] of f) {
    const u = s.filter(x => x.data <= hoje && diasEntre(x.data, hoje) <= 28).slice(-3)
    if (u.length < 3) continue
    if (u[1].nota < u[0].nota * 0.97 && u[2].nota < u[1].nota * 0.97) caindo.push(id)
    if (u[2].nota > u[0].nota * 1.02) subindo.add(id)
  }
  const be = recente(h.bemestar, 7), sono = be.length ? media(be.map(b => b.dados.sono)) : null, disp = be.length ? media(be.map(b => b.dados.disposicao)) : null
  const cansado = be.length >= 3 && (sono! < 7 || disp! < 2.5), seg = segundaDaSemana(hoje)
  const jaLeve = !!perfil.semanaLeve && diasEntre(perfil.semanaLeve, hoje) < 14
  if (caindo.length >= 2 && cansado && !jaLeve) out.push({ id: 'leve', titulo: 'Faça uma semana leve', motivo: `${caindo.slice(0, 3).map(i => exercicio(i).nome).join(', ')} caíram em dois treinos seguidos. Nos últimos dias: ${n1(sono!)} h de sono e disposição ${n1(disp!)} de 5.`, acao: { rotulo: 'Deixar esta semana leve', tipo: 'leve', semana: seg } })
  else if (caindo.length >= 2 && !jaLeve) out.push({ id: 'queda', titulo: 'Sua força caiu em alguns exercícios', motivo: `${caindo.slice(0, 3).map(i => exercicio(i).nome).join(', ')} caíram em dois treinos seguidos. ${be.length < 3 ? 'Anote sono e disposição por 3 dias para eu saber se é cansaço.' : 'O sono parece bom, então confira a comida e o descanso entre as séries.'}` })

  // peso: só valem semanas depois do último ajuste
  const semanas = pesoSemanal(h.peso, hoje).filter(s => !perfil.ajusteEm || s.semana >= segundaDaSemana(perfil.ajusteEm)), r = ritmos(semanas)
  const atual = semanas.length > 0 && diasEntre(semanas.at(-1)!.semana, hoje) <= 14
  if (!semanas.length || !atual) out.push({ id: 'pesar', titulo: 'Pese-se 3 manhãs por semana', motivo: 'Em jejum, depois do banheiro. Um dia isolado engana; com 3 eu calculo a média da semana.' })
  else if (r.length >= 2) {
    const baixo = r.slice(-2).every(x => x.pct < 0.25), alto = r.length >= 3 && r.slice(-3).every(x => x.pct > 0.5), txt = r.slice(alto ? -3 : -2).map(x => `${n2(x.pct)}%`).join(' e ')
    if (baixo) out.push({ id: 'mais-kcal', titulo: 'Coma um pouco mais', motivo: `Seu peso variou ${txt} nas últimas semanas. A meta é 0,25 a 0,5% por semana.`, acao: { rotulo: 'Aumentar 150 kcal na meta', tipo: 'kcal', valor: 150 } })
    else if (alto) {
      const c = h.medidas.filter(m => m.dados.cintura && m.data <= hoje).sort((a, b) => a.data.localeCompare(b.data)).slice(-2)
      const sobe = c.length === 2 && c[1].dados.cintura! > c[0].dados.cintura! && diasEntre(c[1].data, hoje) <= 21
      if (sobe) out.push({ id: 'menos-kcal', titulo: 'Diminua um pouco a comida', motivo: `O peso subiu mais de 0,5% por semana em 3 semanas, e a cintura foi de ${n1(c[0].dados.cintura!)} para ${n1(c[1].dados.cintura!)} cm.`, acao: { rotulo: 'Reduzir 150 kcal na meta', tipo: 'kcal', valor: -150 } })
      else out.push({ id: 'medir-cintura', titulo: 'Meça a cintura', motivo: 'O peso está subindo rápido. A cintura mostra se é gordura demais ou só o começo do treino.' })
    } else out.push({ id: 'peso-ok', titulo: 'Peso no caminho certo', motivo: `Última variação: ${n2(r.at(-1)!.pct)}% na semana. Mantenha a alimentação.` })
  }

  // mais séries só com base, recuperação boa e força subindo
  if (semanaPrograma >= 6 && caindo.length === 0 && be.length >= 3 && !cansado && (!perfil.extrasEm || diasEntre(perfil.extrasEm, hoje) >= 21)) {
    const p = PRIORIDADE.find(x => subindo.has(x.exercicio) && (perfil.extras?.[x.exercicio] ?? 0) < 2)
    if (p) out.push({ id: 'extra-' + p.exercicio, titulo: `Dá para treinar mais ${MUSCULOS[p.musculo].toLowerCase()}`, motivo: `${exercicio(p.exercicio).nome} está subindo e sua recuperação está boa.`, acao: { rotulo: 'Somar 1 série', tipo: 'extra', exercicio: p.exercicio } })
  }
  return out
}

/** Comparação dos últimos 28 dias com os 28 anteriores ou com o começo. */
export function balanco(h: Historico, hoje: string) {
  const ini = somarDias(hoje, -28), linhas: { nome: string; antes: number; agora: number; un: string }[] = []
  const s = pesoSemanal(h.peso, hoje), a = s.filter(x => x.semana <= ini).at(-1) ?? s[0], b = s.at(-1)
  if (a && b && a !== b) linhas.push({ nome: 'Peso médio', antes: a.kg, agora: b.kg, un: 'kg' })
  const med = [...h.medidas].filter(m => m.data <= hoje).sort((x, y) => x.data.localeCompare(y.data))
  for (const [k, nome] of Object.entries(MEDIDAS)) {
    const v = med.filter(m => m.dados[k as Medida] != null), y = v.at(-1), x = v.filter(m => m.data <= ini).at(-1) ?? v[0]
    if (x && y && x !== y) linhas.push({ nome, antes: x.dados[k as Medida]!, agora: y.dados[k as Medida]!, un: k === 'flexoes' ? '' : 'cm' })
  }
  const melhores = [...forca(h.exercicio)].map(([id, v]) => { const x = v.filter(q => q.data <= ini).at(-1) ?? v[0], y = v.at(-1)!; return { id, n: v.length, pct: (y.nota / x.nota - 1) * 100 } }).filter(x => x.n >= 2).sort((x, y) => y.pct - x.pct)
  return { linhas, melhores }
}

export const MEDIDAS = { braco: 'Braço', antebraco: 'Antebraço', peito: 'Peito', cintura: 'Cintura', coxa: 'Coxa', panturrilha: 'Panturrilha', pescoco: 'Pescoço', dedosChao: 'Dedos até o chão', flexoes: 'Flexões seguidas' } as const
export type Medida = keyof typeof MEDIDAS

export function resumo(h: Historico, hoje: string, perfil: Dados['perfil'], cons: Conselho[], fase: string) {
  const d28 = <T extends { data: string }>(x: T[]) => x.filter(r => diasEntre(r.data, hoje) < 28 && r.data <= hoje), L: string[] = []
  L.push(`Resumo do meu treino em ${hoje} (${fase}). Analise e sugira ajustes de treino e dieta, explicando o motivo e o que ainda não dá para concluir.`, '')
  L.push(`Perfil: ${perfil.idade ?? '?'} anos, ${perfil.alturaCm ?? '?'} cm, meta ${perfil.pesoMetaKg ?? '?'} kg. Ajuste atual: ${perfil.ajusteKcal ?? 0} kcal.`)
  L.push('Peso médio por semana: ' + (pesoSemanal(h.peso, hoje).slice(-8).map(s => `${s.semana} ${n2(s.kg)} kg`).join('; ') || 'sem dados'))
  const { linhas, melhores } = balanco(h, hoje)
  L.push('Medidas: ' + (linhas.map(l => `${l.nome} ${n1(l.antes)} → ${n1(l.agora)} ${l.un}`.trim()).join('; ') || 'sem comparação'))
  L.push('Força: ' + (melhores.map(m => `${exercicio(m.id).nome} ${m.pct >= 0 ? '+' : ''}${n1(m.pct)}% em ${m.n} sessões`).join('; ') || 'sem comparação'))
  L.push('Corridas em 28 dias: ' + (d28(h.corrida).map(c => `${c.data} ${c.dados.minutos} min${c.dados.km ? ` ${n1(c.dados.km)} km` : ''} esforço ${c.dados.esforco}`).join('; ') || 'nenhuma'))
  const b = d28(h.bemestar); if (b.length) L.push(`Sono médio ${n1(media(b.map(x => x.dados.sono)))} h, disposição ${n1(media(b.map(x => x.dados.disposicao)))} de 5 (${b.length} dias).`)
  L.push(`Treinos de força em 28 dias: ${new Set(d28(h.exercicio).filter(e => e.dados.series.length).map(e => e.data)).size}. Dores: ${d28(h.dor).map(x => `${x.data} ${exercicio(x.dados.exercicio).nome}${x.dados.nota ? ` (${x.dados.nota})` : ''}`).join('; ') || 'nenhuma'}.`)
  L.push('Coach do app: ' + (cons.map(c => c.titulo).join('; ') || 'nada a mudar'))
  return L.join('\n')
}
