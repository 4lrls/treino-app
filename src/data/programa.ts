import { diasEntre, diaSemana, segundaDaSemana, somarDias } from '../lib/datas'
import { exercicio } from './exercicios'
import type { Musculo } from './musculos'

export const INICIO = '2026-12-28'
export const SEMANAS = 24
export const FIM = somarDias(INICIO, SEMANAS * 7 - 1)
export const INICIO_FUTEBOL = '2027-02-01'
const LEVES = [5, 10, 15, 20]

export type Sessao = 'superiorA' | 'superiorB' | 'pernasA' | 'pernasB' | 'corridaLeve' | 'corridaBracos' | 'corrida' | 'descanso' | 'jogo'
export interface Item { id: string; original: string; series: number }
export interface Dia {
  data: string; semana: number; fase: string; leve: boolean
  sessao: Sessao; titulo: string; corrida?: 'leve' | 'principal'; itens: Item[]; aviso?: string
}
export interface Opcoes { diaJogo?: number | null; trocas?: Record<string, string>; semanaLeve?: string; extras?: Record<string, number> }

export const TITULOS: Record<Sessao, string> = {
  superiorA: 'Superior A · peito, ombro e braços', superiorB: 'Superior B · costas e braços',
  pernasA: 'Saltos + pernas A', pernasB: 'Pernas B + abdômen',
  corridaLeve: 'Corrida leve + abdômen e pescoço', corridaBracos: 'Corrida principal + braços',
  corrida: 'Corrida principal', descanso: 'Descanso + mobilidade leve', jogo: 'Futebol',
}

/** [exercício, séries nas semanas 1-4, séries nas 5-12, séries nas 13-24] */
type Linha = [string, number, number, number]
const TREINOS: Partial<Record<Sessao, Linha[]>> = {
  superiorA: [['flexao', 4, 4, 6], ['pike', 3, 3, 4], ['flexao-declinada', 2, 4, 4], ['elevacao-lateral', 4, 5, 5], ['triceps-mochila', 3, 3, 3], ['rosca-mochila', 3, 3, 4]],
  superiorB: [['remada', 4, 5, 5], ['puxada-elastico', 3, 3, 4], ['pullover', 2, 3, 3], ['crucifixo-inverso', 3, 4, 4], ['flexao-fechada', 2, 3, 3], ['rosca-martelo', 3, 3, 4], ['rosca-punho', 2, 2, 3]],
  pernasA: [['pogo', 2, 3, 4], ['salto-vertical', 2, 3, 4], ['patinador', 2, 3, 3], ['agachamento', 4, 4, 5], ['bulgaro', 3, 4, 4], ['cadeira-parede', 1, 2, 2], ['panturrilha', 4, 5, 6], ['adutor', 2, 2, 3]],
  pernasB: [['stiff', 4, 5, 5], ['flexora-deslizante', 3, 4, 4], ['ponte-unilateral', 3, 3, 4], ['panturrilha-sentada', 4, 5, 6], ['elevacao-pernas', 3, 3, 4], ['prancha-lateral', 2, 2, 3]],
  corridaLeve: [['abdominal-mochila', 3, 4, 4], ['prancha', 2, 3, 3], ['pescoco-flexao', 2, 3, 3], ['pescoco-isometria', 2, 2, 3]],
  corridaBracos: [['rosca-concentrada', 3, 3, 3], ['triceps-mochila', 3, 3, 3], ['flexao', 2, 3, 3], ['rosca-punho', 2, 2, 2], ['extensao-punho', 2, 2, 3]],
}
const BRACOS = new Set(['triceps-mochila', 'rosca-mochila', 'rosca-martelo'])

const FERIAS: Sessao[] = ['descanso', 'superiorA', 'pernasA', 'corridaLeve', 'superiorB', 'pernasB', 'corridaBracos']
/** dias contados a partir do jogo: pernas ficam a 48 h dele, antes e depois */
const APOS_JOGO: Sessao[] = ['jogo', 'descanso', 'pernasA', 'superiorA', 'corridaLeve', 'pernasB', 'superiorB']

export const numeroSemana = (data: string) => Math.floor(diasEntre(INICIO, data) / 7) + 1
export function fase(semana: number) {
  if (semana < 1) return 'Semana de teste'
  if (semana <= 8) return 'Base'
  if (semana <= 16) return 'Construção'
  if (semana <= SEMANAS) return 'Performance'
  return 'Manutenção'
}

export function diaDoPrograma(data: string, op: Opcoes = {}): Dia {
  const semana = numeroSemana(data)
  const futebol = data >= INICIO_FUTEBOL
  const ds = diaSemana(data)
  const comJogo = futebol && op.diaJogo != null
  let sessao = comJogo ? APOS_JOGO[(ds - op.diaJogo! + 7) % 7] : FERIAS[ds]
  if (futebol && sessao === 'corridaBracos') sessao = 'corrida'
  const leve = LEVES.includes(semana) || (!!op.semanaLeve && segundaDaSemana(data) === op.semanaLeve)
  const col = semana <= 4 ? 1 : semana <= 12 ? 2 : 3
  const itens = (TREINOS[sessao] ?? []).map((l): Item => {
    let n = l[col] as number
    if (futebol && BRACOS.has(l[0])) n += 1
    if (semana >= 1) n += op.extras?.[l[0]] ?? 0
    if (semana < 1) n = Math.min(n, 2)
    else if (leve) n = Math.ceil(n * 0.6)
    return { original: l[0], id: op.trocas?.[l[0]] ?? l[0], series: n }
  })
  const corrida = sessao === 'corridaLeve' ? 'leve' : sessao === 'corridaBracos' || sessao === 'corrida' ? 'principal' : undefined
  const aviso = semana < 1 ? 'Semana de teste: 2 séries, sem forçar. O objetivo é aprender os movimentos e achar as cargas.'
    : leve ? 'Semana leve: menos séries de propósito, para o corpo recuperar.'
    : sessao === 'corridaBracos' ? 'Deixe 3 horas ou mais entre a corrida e os braços.' : undefined
  return { data, semana, fase: fase(semana), leve, sessao, titulo: TITULOS[sessao], corrida, itens, aviso }
}

export const semanaDoPrograma = (data: string, op: Opcoes = {}) => {
  const seg = segundaDaSemana(data)
  return Array.from({ length: 7 }, (_, i) => diaDoPrograma(somarDias(seg, i), op))
}

/** Séries por músculo: principal conta 1, secundário conta 0,5. Saltos não entram. */
export function volume(itens: { id: string; series: number }[]) {
  const v: Partial<Record<Musculo, number>> = {}
  for (const { id, series } of itens) {
    const x = exercicio(id)
    if (x.salto) continue
    for (const m of x.principais) v[m] = (v[m] ?? 0) + series
    for (const m of x.secundarios) v[m] = (v[m] ?? 0) + series / 2
  }
  return v
}

/** Versão curta: até 4 exercícios de força, no máximo 3 séries. Saltos ficam de fora. */
export const versaoCurta = (itens: Item[]) =>
  itens.filter(i => !exercicio(i.id).salto).slice(0, 4).map(i => ({ ...i, series: Math.min(i.series, 3) }))

export interface EtapaCorrida { correr: number; andar: number; vezes: number }
const c = (correr: number, andar: number, vezes: number): EtapaCorrida => ({ correr, andar, vezes })
export const CORRIDA = [c(2, 1, 8), c(3, 1, 6), c(4, 1, 5), c(6, 1, 4), c(8, 1, 3), c(12, 1, 2), c(20, 0, 1), c(25, 0, 1), c(30, 0, 1), c(35, 0, 1), c(40, 0, 1), c(45, 0, 1), c(50, 0, 1), c(55, 0, 1), c(60, 0, 1)]

/** Avança uma etapa por semana em que a corrida principal foi concluída com esforço até 7. */
export function etapaCorrida(corridas: { data: string; tipo: string; esforco: number }[], ate: string) {
  const seg = segundaDaSemana(ate)
  const boas = new Set(corridas.filter(x => x.tipo === 'principal' && x.esforco <= 7 && x.data < seg).map(x => segundaDaSemana(x.data)))
  return Math.min(boas.size, CORRIDA.length - 1)
}
export function descreverCorrida(etapa: number, tipo: 'leve' | 'principal') {
  const x = CORRIDA[etapa]
  if (x.andar) {
    const vezes = tipo === 'leve' ? Math.max(2, Math.round(x.vezes * 0.7)) : x.vezes
    return `${vezes} vezes: ${x.correr} min correndo + ${x.andar} min andando`
  }
  return `${tipo === 'leve' ? Math.round(x.correr * 0.7) : x.correr} min sem parar`
}

export interface Segmento { tipo: 'andar' | 'correr'; seg: number; nome: string }
/** Corrida guiada: 5 min andando, os intervalos e 3 min andando no fim. */
export function segmentos(etapa: number, tipo: 'leve' | 'principal'): Segmento[] {
  const x = CORRIDA[etapa], s: Segmento[] = [{ tipo: 'andar', seg: 300, nome: 'Aquecer andando' }]
  if (x.andar) {
    const vezes = tipo === 'leve' ? Math.max(2, Math.round(x.vezes * 0.7)) : x.vezes
    for (let i = 1; i <= vezes; i++) { s.push({ tipo: 'correr', seg: x.correr * 60, nome: `Correr ${i} de ${vezes}` }); if (i < vezes) s.push({ tipo: 'andar', seg: x.andar * 60, nome: 'Andar' }) }
  } else s.push({ tipo: 'correr', seg: (tipo === 'leve' ? Math.round(x.correr * 0.7) : x.correr) * 60, nome: 'Correr' })
  s.push({ tipo: 'andar', seg: 180, nome: 'Soltar andando' })
  return s
}
