import Dexie, { type EntityTable } from 'dexie'
import type { Medida } from './coach'
import type { Serie } from './progressao'

export interface Dados {
  exercicio: { exercicio: string; series: Serie[] }
  corrida: { tipo: 'leve' | 'principal'; minutos: number; km: number; esforco: number }
  dor: { exercicio: string; nota: string }
  peso: { kg: number }
  medidas: Partial<Record<Medida, number>>
  bemestar: { sono: number; disposicao: number }
  agua: { ml: number }
  refeicao: { nome: string; itens: [id: number, gramas: number][] }
  perfil: { ajusteKcal?: number; ajusteEm?: string; semanaLeve?: string; extras?: Record<string, number>; extrasEm?: string; diaJogo: number | null; trocas: Record<string, string>; alturaCm?: number; idade?: number; pesoInicialKg?: number; pesoMetaKg?: number }
}
export type Tipo = keyof Dados
export type Registro<T extends Tipo = Tipo> = {
  [K in T]: { id: string; tipo: K; data: string; atualizado: number; apagado?: boolean; dados: Dados[K] }
}[T]
export type Local = Registro & { sujo: 0 | 1 }

export const banco = new Dexie('treino') as Dexie & {
  registros: EntityTable<Local, 'id'>
  arquivos: EntityTable<{ nome: string; sha: string }, 'nome'>
  /** ficam só neste aparelho: não entram na sincronização */
  fotos: EntityTable<{ id: number; data: string; imagem: Blob }, 'id'>
}
banco.version(1).stores({ registros: 'id, tipo, data, sujo', arquivos: 'nome' })
banco.version(2).stores({ fotos: '++id, data' })

export async function salvar<T extends Tipo>(tipo: T, id: string, data: string, dados: Dados[T], apagado = false) {
  await banco.transaction('rw', banco.registros, async () => {
    const antes = await banco.registros.get(id)
    // nunca volta no tempo, mesmo com o relógio de um aparelho atrasado
    const atualizado = Math.max(Date.now(), (antes?.atualizado ?? 0) + 1)
    await banco.registros.put({ id, tipo, data, dados, atualizado, sujo: 1, ...(apagado && { apagado }) } as Local)
  })
  window.dispatchEvent(new Event('dados-alterados'))
}
