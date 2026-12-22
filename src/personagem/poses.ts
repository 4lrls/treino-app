/** Cada exercício é uma sequência de poses. Medidas em metros; Y para cima, +Z é a frente, +X a esquerda do personagem. */
export type V3 = [number, number, number]
export interface Pose {
  /** centro do quadril e inclinação (graus) para a frente */
  quadril: V3
  inclina: number
  /** flexão extra (graus) da lombar, do peito e do pescoço; negativo estende */
  coluna?: number
  peito?: number
  cabeca?: number
  /** punho e tornozelo esquerdos no mundo; o lado direito é espelhado */
  mao: V3
  pe: V3
  /** direção para onde cotovelo e joelho apontam */
  cotovelo: V3
  joelho: V3
  /** direção dos dedos da mão e da ponta do pé */
  dedos: V3
  palma: V3
  ponta: V3
}
export interface Animacao {
  poses: Pose[]
  /** segundos para chegar em cada pose, e pausa nela */
  tempos: { ate: number; pausa: number }[]
  mochila?: 'maos' | 'costas'
  /** mão fechada, segurando algo */
  punho?: boolean
  camera: { de: V3; para: V3 }
}

const emPe: Pick<Pose, 'dedos' | 'palma' | 'ponta'> = { dedos: [0, -1, 0], palma: [-1, 0, 0], ponta: [0.25, 0, 1] }

const flexaoBase = { cotovelo: [0.75, 0.25, -0.75] as V3, joelho: [0, -1, 0.1] as V3, dedos: [0, 0, 1] as V3, palma: [0, -1, 0] as V3, ponta: [0, -1, 0.45] as V3, pe: [0.09, 0.11, -0.86] as V3 }
const pesAgacho: V3 = [0.17, 0.085, 0]

export const ANIMACOES: Record<string, Animacao> = {
  flexao: {
    camera: { de: [1.75, 0.62, 2.15], para: [0, 0.27, 0.02] },
    tempos: [{ ate: 1, pausa: 0.35 }, { ate: 2.2, pausa: 0.25 }],
    poses: [
      { ...flexaoBase, quadril: [0, 0.42, -0.02], inclina: 71, cabeca: -18, mao: [0.29, 0.07, 0.52] },
      { ...flexaoBase, quadril: [0, 0.2, 0.0], inclina: 85, cabeca: -20, mao: [0.29, 0.07, 0.4 + 0.12] },
    ],
  },
  remada: {
    mochila: 'maos', punho: true,
    camera: { de: [2.45, 1.65, -1.0], para: [0, 0.68, 0.08] },
    tempos: [{ ate: 2, pausa: 0.3 }, { ate: 1, pausa: 0.8 }],
    poses: [
      { ...emPe, quadril: [0, 0.83, -0.2], inclina: 62, cabeca: -28, mao: [0.1, 0.52, 0.3], pe: [0.13, 0.085, 0], cotovelo: [0.6, 0.2, -1], joelho: [0.1, 0, 1], ponta: [0.15, 0, 1] },
      { ...emPe, quadril: [0, 0.83, -0.2], inclina: 59, cabeca: -26, mao: [0.12, 0.8, 0.16], pe: [0.13, 0.085, 0], cotovelo: [0.35, 0.9, -0.7], joelho: [0.1, 0, 1], ponta: [0.15, 0, 1] },
    ],
  },
  agachamento: {
    mochila: 'costas', punho: true,
    camera: { de: [2.4, 1.35, 2.6], para: [0, 0.84, -0.02] },
    tempos: [{ ate: 1.1, pausa: 0.4 }, { ate: 2.2, pausa: 0.3 }],
    poses: [
      { quadril: [0, 0.935, 0], inclina: 2, mao: [0.115, 1.2, 0.155], pe: pesAgacho, cotovelo: [0.35, -1, 0.1], joelho: [0.25, 0, 1], dedos: [0, 1, 0.15], palma: [-0.3, 0, -1], ponta: [0.3, 0, 1] },
      { quadril: [0, 0.43, -0.25], inclina: 34, coluna: -4, cabeca: -22, mao: [0.115, 0.7, 0.1], pe: pesAgacho, cotovelo: [0.35, -1, 0.1], joelho: [0.42, 0, 1], dedos: [0, 1, 0.3], palma: [-0.3, 0, -1], ponta: [0.3, 0, 1] },
    ],
  },
}
