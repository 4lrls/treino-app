import { ALIMENTO } from '../data/alimentos'

export interface Macros { kcal: number; prot: number; gord: number; carb: number }
export interface Metas extends Macros { agua: number; protFaixa: [number, number]; manutencao: number }

/** Mifflin-St Jeor (homem) × atividade, com 12% a mais para ganhar massa. */
export function metas(pesoKg: number, alturaCm: number, idade: number, ajusteKcal = 0): Metas {
  const manutencao = (10 * pesoKg + 6.25 * alturaCm - 5 * idade + 5) * 1.6
  const kcal = Math.round((manutencao * 1.12 + ajusteKcal) / 50) * 50
  const prot = Math.round((pesoKg * 1.8) / 5) * 5, gord = Math.round((pesoKg * 1.1) / 5) * 5
  return { kcal, prot, gord, carb: Math.round((kcal - prot * 4 - gord * 9) / 4 / 5) * 5, agua: Math.round((pesoKg * 38) / 250) * 250, protFaixa: [Math.round(pesoKg * 1.6), Math.round(pesoKg * 2.2)], manutencao: Math.round(manutencao) }
}
export function somar(itens: [number, number][]): Macros {
  const t = { kcal: 0, prot: 0, gord: 0, carb: 0 }
  for (const [id, g] of itens) { const a = ALIMENTO.get(id); if (a) for (const k of ['kcal', 'prot', 'gord', 'carb'] as const) t[k] += (a[k] * g) / 100 }
  return t
}
