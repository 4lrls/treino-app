/** Cada movimento é uma sequência de poses. Medidas em metros; Y para cima, +Z é a frente, +X a esquerda do personagem. */
export type V3 = [number, number, number]
export interface Lado {
  /** punho e tornozelo no mundo (ou no tórax, com maoNoTorax) */
  mao: V3; pe: V3
  maoNoTorax?: boolean
  /** direção para onde cotovelo e joelho apontam */
  cotovelo: V3; joelho: V3
  /** direção dos dedos e da palma; sem elas a mão segue o antebraço com `giro` (0 palma para cima, 90 neutra, 180 para baixo) */
  dedos?: V3; palma?: V3; giro?: number; dobraMao?: number
  /** direção da ponta do pé, ou ângulo do tornozelo em relação à canela */
  ponta?: V3; tornozelo?: number
  /** para onde aponta o peito do pé, quando não é para cima */
  cima?: V3
}
export interface Bagagem { p?: V3; gira?: number }
export interface Pose extends Lado {
  quadril: V3
  /** graus: inclinar à frente (90 = de bruços, -90 = de costas) e girar em torno do próprio eixo */
  inclina: number; torcao?: number
  /** flexão extra da lombar, do peito e do pescoço; negativo estende */
  coluna?: number; peito?: number; cabeca?: number; giroTorax?: number
  /** lado direito, em coordenadas do mundo; o que faltar é espelhado do esquerdo */
  dir?: Partial<Lado>
  bagagem?: Bagagem
}
export type Objeto = { tipo: 'banco' | 'degrau' | 'parede' | 'porta' | 'batente'; p: V3 }
export interface Animacao {
  poses: Pose[]
  /** segundos para chegar em cada pose, e pausa nela */
  tempos: [number, number][]
  mochila?: 'maos' | 'maoE' | 'costas' | 'peito' | 'fixa'
  bagagem?: Bagagem
  punho?: boolean
  halteres?: 'ambos' | 'E'
  /** pontos de onde saem os elásticos: um para cada mão */
  elastico?: [V3, V3]
  toalha?: boolean
  objetos?: Objeto[]
  /** ângulo da câmera em graus: 0 = de frente, 90 = lado esquerdo, 180 = de costas; e altura */
  olhar: [number, number]
  semTapete?: boolean
}

const G = Math.PI / 180
/** corpo reto apoiado na ponta dos pés: ângulo com o chão e posição do tornozelo */
const reto = (ang: number, y: number, z: number) => ({ quadril: [0, y + 0.875 * Math.sin(ang * G), z + 0.875 * Math.cos(ang * G)] as V3, inclina: 90 - ang, pe: [0.09, y, z] as V3 })
/** tornozelo quando a ponta do pé fica presa em (y, z) e o calcanhar sobe `ang` graus */
const naPonta = (x: number, y: number, z: number, ang: number) => ({ pe: [x, y + 0.14 * Math.sin(ang * G) + 0.085 * Math.cos(ang * G), z - 0.14 * Math.cos(ang * G) + 0.085 * Math.sin(ang * G)] as V3, ponta: [0, -Math.sin(ang * G), Math.cos(ang * G)] as V3 })

const P = <T extends Partial<Pose>>(x: T) => x
const palmaChao = P({ dedos: [0, 0, 1], palma: [0, -1, 0] })
const pontaChao = P({ ponta: [0, -1, 0.45], joelho: [0, -1, 0.1] })
const pesFirmes = P({ pe: [0.13, 0.085, 0], joelho: [0.1, 0, 1], ponta: [0.15, 0, 1] })
const bracosSoltos = P({ mao: [0.27, 0.84, 0.03], cotovelo: [0.2, 0, -1], giro: 90 })
const flexao = P({ ...palmaChao, ...pontaChao, cotovelo: [0.75, 0.25, -0.75], pe: [0.09, 0.11, -0.86] })
const emPe = P({ quadril: [0, 0.93, 0], inclina: 0, ...pesFirmes })
const sentado = P({ quadril: [0, 0.57, 0], inclina: 0, pe: [0.15, 0.085, 0.42], joelho: [0.15, 0.5, 1], ponta: [0.15, 0, 1] })
const deitado = P({ inclina: -90, joelho: [0, 1, 0.2], ponta: [0, 0, 1] })
const maosNoChao = P({ mao: [0.32, 0.05, 0.02], cotovelo: [1, 0, 0], dedos: [0, 0, 1], palma: [0, -1, 0] })
const alcas = P({ mao: [0.115, 0.015, 0.155], maoNoTorax: true, cotovelo: [0.35, -1, 0.1], dedos: [0, 1, 0.15], palma: [-0.3, 0, -1] })
const quatroApoios = P({ quadril: [0, 0.51, -0.2], inclina: 90, pe: [0.1, 0.07, -0.63], joelho: [0, -1, 0.3], tornozelo: 78, mao: [0.2, 0.05, 0.25], cotovelo: [0.4, 0, -1], ...palmaChao })
/** deitado de lado, com o lado esquerdo no chão e o rosto para -X */
const deLado = P({ torcao: -90, joelho: [-1, 0, 0], ponta: [-1, 0, 0] })

const flexaoCom = (extra: Partial<Animacao> = {}): Animacao => ({
  olhar: [39, 11], tempos: [[1, 0.35], [2.2, 0.25]], ...extra,
  poses: [
    { ...flexao, quadril: [0, 0.42, -0.02], inclina: 71, cabeca: -18, mao: [0.29, 0.05, 0.52] },
    { ...flexao, quadril: [0, 0.2, 0], inclina: 85, cabeca: -20, mao: [0.29, 0.05, 0.52] },
  ],
})
const inclinado = P({ quadril: [0, 0.83, -0.2], inclina: 62, cabeca: -28, ...pesFirmes })
const lateral = (d: 1 | -1): Pose => {
  const apoio: V3 = [0.36 * d, 0.085, 0], solto: V3 = [0.1 * d, 0.3, -0.38], frente: V3 = [0.12 * d, 0.95, 0.38], tras: V3 = [0.52 * d, 0.85, -0.22]
  const a = P({ pe: apoio, tornozelo: 0, ponta: [0, 0, 1] }), b = P({ pe: solto, tornozelo: 45 })
  const [e, r] = d === 1 ? [a, b] : [b, a]
  return { quadril: [0.27 * d, 0.7, -0.1], inclina: 32, cabeca: -20, joelho: [0.1, 0, 1], cotovelo: [0.3, 0, -1], giro: 90, ...e, mao: d === 1 ? tras : frente, dir: { ...r, mao: d === 1 ? frente : tras, joelho: [-0.1, 0, 1], cotovelo: [-0.3, 0, -1] } } as Pose
}
const giroQuadril = (x: number, z: number): Pose => ({ ...emPe, quadril: [x, 0.915, z], inclina: -z * 60, pe: [0.17, 0.085, 0], mao: [0.17, 0.98 + z * 0.1, 0.03 + z], cotovelo: [1, 0, -0.5], dedos: [-0.6, -0.5, 0.5], palma: [-0.8, 0, -0.4] } as Pose)

export const ANIMACOES: Record<string, Animacao> = {
  // ---------- Empurrar
  flexao: flexaoCom(),
  'flexao-mochila': flexaoCom({ mochila: 'costas' }),
  'flexao-inclinada': {
    olhar: [48, 12], tempos: [[1, 0.35], [2.2, 0.25]], objetos: [{ tipo: 'banco', p: [0, 0, 0.42] }],
    poses: [
      { ...flexao, ...reto(41, 0.11, -0.75), mao: [0.2, 0.48, 0.42], cabeca: -10 },
      { ...flexao, ...reto(24, 0.11, -0.75), mao: [0.2, 0.48, 0.42], cabeca: -12 },
    ] as Pose[],
  },
  'flexao-declinada': {
    olhar: [48, 12], tempos: [[1, 0.35], [2.2, 0.25]], objetos: [{ tipo: 'banco', p: [0, 0, -0.9] }],
    poses: [
      { ...flexao, ...reto(1, 0.565, -0.86), mao: [0.29, 0.05, 0.5], cabeca: -15 },
      { ...flexao, ...reto(-16, 0.565, -0.86), mao: [0.29, 0.05, 0.5], cabeca: -22 },
    ] as Pose[],
  },
  'flexao-fechada': {
    olhar: [52, 14], tempos: [[1, 0.35], [2.2, 0.25]],
    poses: [
      { ...flexao, cotovelo: [0.15, 0.3, -1], quadril: [0, 0.42, -0.02], inclina: 71, cabeca: -18, mao: [0.15, 0.05, 0.5] },
      { ...flexao, cotovelo: [0.15, 0.3, -1], quadril: [0, 0.2, 0], inclina: 85, cabeca: -20, mao: [0.15, 0.05, 0.4] },
    ].map(x => ({ ...x, mao: [0.17, 0.05, 0.46] })) as Pose[],
  },
  'flexao-arqueiro': {
    olhar: [25, 17], tempos: [[1.2, 0.3], [2.2, 0.3]],
    poses: [
      { ...flexao, quadril: [0, 0.36, -0.01], inclina: 75, cabeca: -18, mao: [0.5, 0.05, 0.46], dedos: [0.6, 0, 0.8] },
      { ...flexao, quadril: [0.17, 0.2, 0], inclina: 85, cabeca: -20, mao: [0.5, 0.05, 0.46], dedos: [0.6, 0, 0.8], dir: { mao: [-0.5, 0.05, 0.46], pe: [-0.09, 0.11, -0.86] } },
    ],
  },
  pike: {
    olhar: [70, 12], tempos: [[1.2, 0.3], [2.4, 0.2]],
    poses: [
      { ...flexao, quadril: [0, 0.79, -0.1], inclina: 131, cabeca: -5, mao: [0.24, 0.05, 0.56], pe: [0.09, 0.13, -0.64] },
      { ...flexao, quadril: [0, 0.69, -0.03], inclina: 140, cabeca: -22, mao: [0.24, 0.05, 0.56], pe: [0.09, 0.13, -0.64] },
    ],
  },
  desenvolvimento: {
    olhar: [32, 8], mochila: 'maos', bagagem: { p: [0, 0.02, 0] }, tempos: [[1.2, 0.4], [2.2, 0.3]],
    poses: [
      { ...emPe, mao: [0.165, 1.87, 0.03], cotovelo: [0.7, 0, 0.6], dedos: [0, 1, 0.1], palma: [-1, 0, 0] },
      { ...emPe, mao: [0.165, 1.3, 0.24], cotovelo: [0.4, -1, 0.1], dedos: [0, 1, 0.3], palma: [-1, 0, 0] },
    ],
  },
  'elevacao-lateral': {
    olhar: [22, 8], halteres: 'ambos', punho: true, tempos: [[1.2, 0.3], [2.6, 0.2]],
    poses: [
      { ...emPe, mao: [0.72, 1.34, 0.08], cotovelo: [0, 0.1, -1], giro: 90 },
      { ...emPe, mao: [0.29, 0.86, 0.06], cotovelo: [0.3, 0, -1], giro: 110 },
    ],
  },
  'triceps-elastico': {
    olhar: [115, 8], punho: true, elastico: [[0.02, 0.03, -0.32], [-0.2, 0.03, -0.32]], tempos: [[1.2, 0.4], [2.2, 0.2]],
    poses: [1.9, 1.52].map((y, i) => ({ ...emPe, quadril: [0, 0.9, 0], inclina: 3, pe: [0.1, 0.085, 0.2], dir: { pe: [-0.1, 0.085, -0.3] }, mao: [0.08, y, i ? -0.21 : -0.05], cotovelo: [0.25, 1, 0.45], giro: 90 })) as Pose[],
  },
  'triceps-mochila': {
    olhar: [115, 8], mochila: 'maos', punho: true, objetos: [{ tipo: 'banco', p: [0, 0, -0.03] }], tempos: [[1.3, 0.4], [2.4, 0.3]],
    poses: [
      { ...sentado, mao: [0.07, 1.53, -0.14], cotovelo: [0.2, 1, 0.5], giro: 90, bagagem: { p: [0, -0.2, -0.1] } },
      { ...sentado, mao: [0.07, 1.17, -0.24], cotovelo: [0.2, 1, 0.5], giro: 90, bagagem: { p: [0, -0.255, -0.03] } },
    ],
  },
  // ---------- Puxar
  remada: {
    mochila: 'maos', punho: true, olhar: [112, 20], tempos: [[2, 0.3], [1, 0.8]],
    poses: [
      { ...inclinado, dedos: [0, -1, 0], palma: [-1, 0, 0], mao: [0.1, 0.52, 0.3], cotovelo: [0.6, 0.2, -1] },
      { ...inclinado, inclina: 59, dedos: [0, -1, 0], palma: [-1, 0, 0], mao: [0.12, 0.8, 0.16], cotovelo: [0.35, 0.9, -0.7] },
    ],
  },
  'remada-unilateral': {
    mochila: 'maoE', punho: true, objetos: [{ tipo: 'banco', p: [-0.2, 0, 0.36] }], olhar: [110, 20], tempos: [[2, 0.3], [1, 0.8]],
    poses: [[0.24, 0.5, 0.27], [0.26, 0.86, 0.02]].map(m => ({ ...inclinado, quadril: [0, 0.82, -0.18], inclina: 68, mao: m, cotovelo: [0.2, 0.9, -0.8], giro: 90, pe: [0.14, 0.085, -0.12], dir: { mao: [-0.2, 0.49, 0.34], cotovelo: [-1, 0, -0.4], pe: [-0.14, 0.085, 0.02], dedos: [0, -0.2, 1], palma: [0, -1, 0] } })) as Pose[],
  },
  'remada-elastico': {
    punho: true, elastico: [[0.09, 0.1, 0.6], [-0.09, 0.1, 0.6]], olhar: [118, 22], tempos: [[2.2, 0.2], [1, 0.8]],
    poses: [
      { quadril: [0, 0.115, -0.28], inclina: 8, pe: [0.09, 0.09, 0.53], joelho: [0, 1, 0], ponta: [0, 1, 0.2], mao: [0.1, 0.37, 0.2], cotovelo: [0.3, -0.5, -1], giro: 90 },
      { quadril: [0, 0.115, -0.28], inclina: -6, peito: -5, pe: [0.09, 0.09, 0.53], joelho: [0, 1, 0], ponta: [0, 1, 0.2], mao: [0.2, 0.3, -0.14], cotovelo: [0.25, 0, -1], giro: 90 },
    ],
  },
  'puxada-elastico': {
    punho: true, elastico: [[0.04, 2.0, 0.78], [-0.04, 2.0, 0.78]], objetos: [{ tipo: 'porta', p: [0, 0, 0.83] }], olhar: [130, 12], tempos: [[2.2, 0.2], [1.1, 0.7]],
    poses: [
      { quadril: [0, 0.5, -0.12], inclina: 10, pe: [0.1, 0.07, -0.52], joelho: [0, -0.3, 1], tornozelo: 78, mao: [0.22, 1.42, 0.24], cotovelo: [1, -0.2, 0.2], giro: 150 },
      { quadril: [0, 0.5, -0.12], inclina: 4, peito: -5, pe: [0.1, 0.07, -0.52], joelho: [0, -0.3, 1], tornozelo: 78, mao: [0.27, 0.98, 0.17], cotovelo: [0.6, -1, -0.5], giro: 150 },
    ],
  },
  pullover: {
    mochila: 'maos', olhar: [72, 20], tempos: [[1.6, 0.3], [2.6, 0.3]],
    poses: [
      { ...deitado, quadril: [0, 0.115, 0.3], pe: [0.13, 0.085, 0.72], mao: [0.165, 0.62, -0.17], cotovelo: [0.8, 0, 0.5], dedos: [0, 1, 0], palma: [-1, 0, 0], bagagem: { p: [0, 0.06, 0], gira: 0 } },
      { ...deitado, quadril: [0, 0.115, 0.3], pe: [0.13, 0.085, 0.72], mao: [0.165, 0.22, -0.63], cotovelo: [0.8, 0.5, 0], dedos: [0, 0, -1], palma: [-1, 0, 0], bagagem: { p: [0, -0.02, -0.08], gira: -90 } },
    ],
  },
  'crucifixo-inverso': {
    halteres: 'ambos', punho: true, olhar: [140, 24], tempos: [[2.4, 0.2], [1.2, 0.5]],
    poses: [
      { ...inclinado, inclina: 68, mao: [0.12, 0.48, 0.24], cotovelo: [1, 0.2, -0.2], giro: 90 },
      { ...inclinado, inclina: 68, mao: [0.69, 0.98, 0.18], cotovelo: [0.1, 1, -0.3], giro: 90 },
    ],
  },
  // ---------- Bíceps e antebraço
  'rosca-mochila': {
    mochila: 'maos', punho: true, bagagem: { p: [0, -0.27, 0.05] }, olhar: [38, 8], tempos: [[1.1, 0.5], [2.6, 0.3]],
    poses: [
      { ...emPe, mao: [0.11, 1.26, 0.3], cotovelo: [0.2, -1, -0.5], giro: 60 },
      { ...emPe, mao: [0.11, 0.86, 0.2], cotovelo: [0.25, 0, -1], giro: 40 },
    ],
  },
  'rosca-martelo': {
    halteres: 'ambos', punho: true, elastico: [[0.13, 0.03, 0.04], [-0.13, 0.03, 0.04]], olhar: [42, 8], tempos: [[1.1, 0.5], [2.6, 0.3]],
    poses: [
      { ...emPe, mao: [0.23, 1.28, 0.24], cotovelo: [0.15, -1, -0.5], giro: 90 },
      { ...emPe, mao: [0.26, 0.85, 0.08], cotovelo: [0.1, 0, -1], giro: 90 },
    ],
  },
  'rosca-concentrada': {
    halteres: 'E', punho: true, objetos: [{ tipo: 'banco', p: [0, 0, -0.03] }], olhar: [-28, 14], tempos: [[1.1, 0.6], [2.6, 0.3]],
    poses: [[0.12, 0.8, 0.52], [0.1, 0.36, 0.42]].map((m, i) => ({ ...sentado, inclina: 42, cabeca: -5, pe: [0.3, 0.085, 0.42], joelho: [0.5, 0.4, 1], ponta: [0.4, 0, 1], mao: m, cotovelo: i ? [0.4, 0, -1] : [0.3, -1, -0.4], giro: 10, dir: { mao: [-0.28, 0.6, 0.36], cotovelo: [-1, 0.3, -0.2], giro: 180 } })) as Pose[],
  },
  'rosca-punho': {
    halteres: 'ambos', punho: true, objetos: [{ tipo: 'banco', p: [0, 0, -0.03] }], olhar: [62, 14], tempos: [[0.9, 0.4], [1.8, 0.2]],
    poses: [50, -40].map(d => ({ ...sentado, inclina: 30, cabeca: 10, mao: [0.17, 0.62, 0.49], cotovelo: [0.3, -0.2, -1], giro: 0, dobraMao: d })) as Pose[],
  },
  'extensao-punho': {
    halteres: 'ambos', punho: true, objetos: [{ tipo: 'banco', p: [0, 0, -0.03] }], olhar: [62, 14], tempos: [[0.9, 0.4], [1.8, 0.2]],
    poses: [-45, 45].map(d => ({ ...sentado, inclina: 30, cabeca: 10, mao: [0.17, 0.62, 0.49], cotovelo: [0.3, -0.2, -1], giro: 180, dobraMao: d })) as Pose[],
  },
  // ---------- Pernas
  agachamento: {
    mochila: 'costas', punho: true, olhar: [43, 9], tempos: [[1.1, 0.4], [2.2, 0.3]],
    poses: [
      { ...alcas, quadril: [0, 0.93, 0], inclina: 2, pe: [0.17, 0.085, 0], joelho: [0.25, 0, 1], ponta: [0.3, 0, 1] },
      { ...alcas, quadril: [0, 0.43, -0.25], inclina: 34, coluna: -4, cabeca: -22, pe: [0.17, 0.085, 0], joelho: [0.42, 0, 1], ponta: [0.3, 0, 1] },
    ],
  },
  bulgaro: {
    mochila: 'costas', punho: true, objetos: [{ tipo: 'banco', p: [-0.1, 0, -0.74] }], olhar: [62, 10], tempos: [[1.2, 0.3], [2.2, 0.3]],
    poses: [0.86, 0.55].map(y => ({ ...alcas, quadril: [0, y, -0.05], inclina: y < 0.7 ? 16 : 6, pe: [0.1, 0.085, 0.2], joelho: [0.05, 0, 1], ponta: [0, 0, 1], dir: { pe: [-0.1, 0.515, -0.62], joelho: [0, -1, 0.5], ponta: [0, -0.12, -1], cima: [0, -1, 0] } })) as Pose[],
  },
  'cadeira-parede': {
    objetos: [{ tipo: 'parede', p: [0, 0, -0.17] }], olhar: [58, 10], tempos: [[1.8, 0.2], [1.8, 0.2]],
    poses: [0, -3].map(b => ({ quadril: [0, 0.53, 0], inclina: 0, peito: b, cabeca: -b, pe: [0.13, 0.085, 0.42], joelho: [0.1, 0.4, 1], ponta: [0.1, 0, 1], mao: [0.27, 0.45, 0.02], cotovelo: [0.2, 0, -1], giro: 90 })) as Pose[],
  },
  stiff: {
    mochila: 'maos', punho: true, olhar: [75, 8], tempos: [[1.3, 0.4], [2.4, 0.3]],
    poses: [
      { ...emPe, mao: [0.1, 0.84, 0.17], cotovelo: [0.8, 0, -0.6], giro: 180 },
      { ...emPe, quadril: [0, 0.87, -0.22], inclina: 76, cabeca: -22, mao: [0.1, 0.47, 0.22], cotovelo: [0.8, 0, -0.6], giro: 180 },
    ],
  },
  'ponte-unilateral': {
    olhar: [75, 12], tempos: [[1.1, 1], [2, 0.2]],
    poses: [
      { ...deitado, ...maosNoChao, quadril: [0, 0.33, -0.05], inclina: -119, cabeca: 26, pe: [0.09, 0.085, 0.38], dir: { pe: [-0.09, 0.78, 0.66], joelho: [0, 1, 0], ponta: [0, 1, 0.3] } },
      { ...deitado, ...maosNoChao, quadril: [0, 0.115, 0], pe: [0.09, 0.085, 0.38], dir: { pe: [-0.09, 0.56, 0.71], joelho: [0, 1, 0], ponta: [0, 1, 0.3] } },
    ],
  },
  'flexora-deslizante': {
    toalha: true, olhar: [75, 12], tempos: [[1.6, 0.5], [2.8, 0.2]],
    poses: [
      { ...deitado, ...maosNoChao, quadril: [0, 0.33, -0.05], inclina: -119, cabeca: 26, pe: [0.09, 0.08, 0.34], ponta: [0, 0.8, 1] },
      { ...deitado, ...maosNoChao, quadril: [0, 0.2, -0.01], inclina: -101, cabeca: 10, pe: [0.09, 0.08, 0.78], ponta: [0, 1, 0.5] },
    ],
  },
  panturrilha: {
    objetos: [{ tipo: 'degrau', p: [0.06, 0, 0.14] }, { tipo: 'parede', p: [0, 0, 0.62] }], olhar: [100, 6], tempos: [[1, 0.9], [2, 0.5]],
    poses: [[40, 1.2], [-20, 1.05]].map(([a, y]) => ({ quadril: [0.03, naPonta(0.09, 0.16, 0.1, a).pe[1] + 0.845, naPonta(0.09, 0.16, 0.1, a).pe[2]], inclina: 2, ...naPonta(0.09, 0.16, 0.1, a), joelho: [0, 0, 1], mao: [0.2, y + 0.15, 0.53], cotovelo: [0.5, -1, 0], dedos: [0, 1, 0.1], palma: [0, 0, 1], dir: { pe: [-0.1, y - 0.55, -0.36], joelho: [0, 0, 1], tornozelo: 30 } })) as Pose[],
  },
  'panturrilha-sentada': {
    mochila: 'fixa', objetos: [{ tipo: 'banco', p: [0, 0, -0.03] }], olhar: [68, 8], tempos: [[0.9, 0.7], [1.8, 0.2]],
    poses: [38, 0].map(a => { const n = naPonta(0.13, 0, 0.52, a), k = a ? 0.075 : 0; return { ...sentado, ...n, joelho: [0.05, 0.6, 1], mao: [0.12, 0.75 + k, 0.3], cotovelo: [0.8, 0, -0.6], ...palmaChao, bagagem: { p: [0, 0.66 + k * 0.75, 0.25], gira: 90 - k * 130 } } }) as Pose[],
  },
  adutor: {
    olhar: [-62, 20], tempos: [[1.1, 0.4], [2, 0.2]],
    poses: [0.3, 0.075].map(y => ({ ...deLado, quadril: [0, 0.155, 0], inclina: 84, cabeca: 0, pe: [0, y, -0.84], mao: [-0.02, 0.05, 0.93], cotovelo: [-1, 0, 0], dedos: [0, 0, 1], palma: [0, 1, 0], dir: { pe: [-0.34, 0.085, -0.3], joelho: [-0.6, 1, 0.3], ponta: [-1, 0, 0.1], mao: [-0.3, 0.05, 0.28], cotovelo: [0, 1, -0.5], dedos: [0, 0, 1], palma: [0, -1, 0] } })) as Pose[],
  },
  // ---------- Abdômen
  'abdominal-mochila': {
    mochila: 'peito', olhar: [75, 14], tempos: [[1.2, 0.5], [2.2, 0.2]],
    poses: [[22, 26, 8], [0, 0, 0]].map(([c, t, n]) => ({ ...deitado, quadril: [0, 0.115, 0], coluna: c, peito: t, cabeca: n, pe: [0.13, 0.085, 0.4], mao: [0.1, 0.08, 0.275], maoNoTorax: true, cotovelo: [1, 0, 0.3], giro: 90 })) as Pose[],
  },
  'elevacao-pernas': {
    olhar: [75, 14], tempos: [[1.5, 0.3], [2.6, 0.2]],
    poses: [
      { ...deitado, ...maosNoChao, quadril: [0, 0.16, -0.02], inclina: -112, coluna: 22, pe: [0.06, 0.98, 0.12], ponta: [0, 1, 0.5], joelho: [0, 0, 1], cotovelo: [1, 0, 0] },
      { ...deitado, ...maosNoChao, quadril: [0, 0.115, 0], pe: [0.06, 0.24, 0.83], ponta: [0, 1, 0.8] },
    ],
  },
  prancha: {
    olhar: [68, 10], tempos: [[1.8, 0.2], [1.8, 0.2]],
    poses: [0, -3].map(b => ({ ...pontaChao, ...palmaChao, ...reto(9.5, 0.11, -0.86), peito: b, cabeca: -12, mao: [0.17, 0.045, 0.67], cotovelo: [0.1, -1, -0.3] })) as Pose[],
  },
  'prancha-lateral': {
    olhar: [-58, 10], tempos: [[1.8, 0.2], [1.8, 0.2]],
    poses: [0.37, 0.38].map(y => ({ ...deLado, quadril: [0, y, 0], inclina: 75, pe: [0.02, 0.075, -0.8], tornozelo: 10, mao: [-0.24, 0.05, 0.42], cotovelo: [0.2, -1, 0], dedos: [-1, 0, 0], palma: [0, -1, 0], dir: { pe: [0, 0.17, -0.82], joelho: [-1, 0, 0], tornozelo: 10, mao: [-0.03, y + 0.19, 0.07], cotovelo: [0.1, 1, 0], dedos: [-0.3, -0.3, -1], palma: [0, -1, 0] } })) as Pose[],
  },
  // ---------- Pescoço
  'pescoco-flexao': {
    olhar: [70, 14], tempos: [[1.2, 0.5], [2, 0.3]],
    poses: [38, 4].map(n => ({ ...deitado, ...maosNoChao, quadril: [0, 0.115, 0], cabeca: n, pe: [0.13, 0.085, 0.4] })) as Pose[],
  },
  'pescoco-isometria': {
    olhar: [18, 6], tempos: [[1.4, 1.2], [1.4, 0.3]],
    poses: [0.105, 0.115].map(x => ({ ...emPe, mao: [x + 0.02, 1.57, 0.06], cotovelo: [1, -0.4, 0.2], dedos: [-0.1, 1, 0], palma: [-1, 0, 0], dir: { mao: [-0.27, 0.84, 0.03], cotovelo: [-0.2, 0, -1], giro: 90 } })) as Pose[],
  },
  // ---------- Saltos
  pogo: {
    olhar: [48, 8], tempos: [[0.22, 0.03], [0.22, 0]],
    poses: [
      { ...bracosSoltos, quadril: [0, 1.1, 0], inclina: 2, mao: [0.29, 1.09, 0.17], cotovelo: [0.2, -0.3, -1], pe: [0.1, 0.27, -0.03], joelho: [0, 0, 1], tornozelo: 45 },
      { ...bracosSoltos, quadril: [0, 0.915, 0], inclina: 4, mao: [0.29, 0.9, 0.15], cotovelo: [0.2, -0.3, -1], pe: [0.1, 0.11, -0.02], joelho: [0, 0, 1], tornozelo: 8 },
    ],
  },
  'salto-vertical': {
    olhar: [52, 8], tempos: [[0.6, 0.15], [0.3, 0], [0.3, 0], [0.3, 0.05], [0.34, 0], [0.3, 0.9]],
    poses: [
      { ...pesFirmes, quadril: [0, 0.58, -0.2], inclina: 42, cabeca: -20, mao: [0.3, 0.72, -0.38], cotovelo: [0.2, 0.3, -1], giro: 90, tornozelo: 0 },
      { ...pesFirmes, quadril: [0, 0.76, -0.1], inclina: 26, cabeca: -12, mao: [0.3, 0.72, 0.28], cotovelo: [0.4, -0.3, -1], giro: 90, tornozelo: 0 },
      { ...pesFirmes, quadril: [0, 0.99, 0.02], inclina: 2, mao: [0.24, 1.72, 0.32], cotovelo: [0.5, -0.2, -0.3], giro: 90, pe: [0.13, 0.16, -0.03], tornozelo: 45 },
      { ...pesFirmes, quadril: [0, 1.36, 0.03], inclina: 0, mao: [0.22, 2.3, 0.15], cotovelo: [0.5, 0, -0.3], giro: 90, pe: [0.12, 0.53, -0.02], tornozelo: 55 },
      { ...pesFirmes, quadril: [0, 0.95, 0], inclina: 4, mao: [0.32, 1.35, 0.4], cotovelo: [0.4, -0.5, -1], giro: 90, pe: [0.13, 0.13, -0.02], tornozelo: 20 },
      { ...pesFirmes, quadril: [0, 0.68, -0.16], inclina: 32, cabeca: -18, mao: [0.24, 0.98, 0.42], cotovelo: [0.4, -0.5, -1], giro: 90, tornozelo: 0 },
    ].map((x, i) => (i < 2 || i === 5 ? { ...x, tornozelo: undefined } : { ...x, ponta: undefined })) as Pose[],
  },
  patinador: {
    olhar: [14, 10], semTapete: true, tempos: [[0.35, 0.8], [0.3, 0], [0.35, 0.8], [0.3, 0]],
    poses: [lateral(1), { ...lateral(1), quadril: [0, 0.98, -0.05], inclina: 18, mao: [0.35, 0.95, 0.1], pe: [0.22, 0.24, -0.12], dir: { ...lateral(1).dir, mao: [-0.35, 0.95, 0.1], pe: [-0.22, 0.24, -0.12] } },
      lateral(-1), { ...lateral(-1), quadril: [0, 0.98, -0.05], inclina: 18, mao: [0.35, 0.95, 0.1], pe: [0.22, 0.24, -0.12], dir: { ...lateral(-1).dir, mao: [-0.35, 0.95, 0.1], pe: [-0.22, 0.24, -0.12] } }],
  },
  // ---------- Aquecimento
  'gato-camelo': {
    olhar: [75, 12], tempos: [[2, 0.5], [2, 0.5]],
    poses: [
      { ...quatroApoios, quadril: [0, 0.5, -0.2], inclina: 66, coluna: 28, peito: 32, cabeca: 30 },
      { ...quatroApoios, quadril: [0, 0.5, -0.2], inclina: 102, coluna: -16, peito: -14, cabeca: -30 },
    ] as Pose[],
  },
  'circulos-quadril': {
    olhar: [28, 10], tempos: [[0.7, 0], [0.7, 0], [0.7, 0], [0.7, 0]],
    poses: [giroQuadril(0.09, 0), giroQuadril(0, 0.09), giroQuadril(-0.09, 0), giroQuadril(0, -0.09)],
  },
  'balanco-perna': {
    olhar: [75, 8], objetos: [{ tipo: 'parede', p: [-0.72, 0, 0] }], tempos: [[0.8, 0], [0.8, 0]],
    poses: [[0.52, 0.66, -4], [0.32, -0.55, 12]].map(([y, z, i]) => ({ ...emPe, inclina: i, pe: [0.11, y, z], joelho: [0, 0.2, 1], ponta: undefined, tornozelo: 5, mao: [0.36, 1.0, z > 0 ? -0.15 : 0.25], cotovelo: [0.4, 0, -1], giro: 90, dir: { pe: [-0.09, 0.085, 0], joelho: [0, 0, 1], ponta: [0, 0, 1], tornozelo: 0, mao: [-0.61, 1.22, 0.1], cotovelo: [0, -1, -0.3], dedos: [0, 1, 0.2], palma: [-1, 0, 0] } })) as Pose[],
  },
  'agachamento-livre': {
    olhar: [43, 9], tempos: [[1.4, 0.3], [2.4, 0.6]],
    poses: [
      { quadril: [0, 0.93, 0], inclina: 2, pe: [0.17, 0.085, 0], joelho: [0.25, 0, 1], ponta: [0.3, 0, 1], mao: [0.22, 1.28, 0.5], cotovelo: [0.5, -1, 0], giro: 180 },
      { quadril: [0, 0.4, -0.23], inclina: 32, cabeca: -20, pe: [0.17, 0.085, 0], joelho: [0.42, 0, 1], ponta: [0.3, 0, 1], mao: [0.2, 0.86, 0.5], cotovelo: [0.5, -1, 0], giro: 180 },
    ],
  },
  // ---------- Alongamento
  'along-posterior': {
    olhar: [80, 8], objetos: [{ tipo: 'degrau', p: [0.1, 0, 0.5] }], tempos: [[2.2, 2.5], [1.8, 0.4]],
    poses: [
      { ...emPe, quadril: [0, 0.89, -0.17], inclina: 50, cabeca: -12, pe: [0.1, 0.25, 0.4], joelho: [0, 1, 0.3], ponta: [0, 0.8, 1], mao: [0.13, 0.63, 0.16], cotovelo: [0.6, 0.2, -0.8], giro: 180, dir: { pe: [-0.1, 0.085, -0.12], joelho: [0, 0, 1], ponta: [0, 0, 1] } },
      { ...emPe, quadril: [0, 0.9, -0.1], inclina: 8, pe: [0.1, 0.25, 0.4], joelho: [0, 1, 0.3], ponta: [0, 0.8, 1], mao: [0.17, 0.84, 0.13], cotovelo: [0.6, 0, -0.8], giro: 180, dir: { pe: [-0.1, 0.085, -0.12], joelho: [0, 0, 1], ponta: [0, 0, 1] } },
    ],
  },
  'along-quadril': {
    olhar: [70, 10], tempos: [[2.2, 2.5], [1.8, 0.4]],
    poses: [[0.44, 0.1], [0.5, -0.03]].map(([y, z]) => ({ quadril: [0, y, z], inclina: -4, pe: [0.1, 0.085, 0.42], joelho: [0, 0.4, 1], ponta: [0, 0, 1], mao: [0.13, 0.6, 0.4 + z * 0.4], cotovelo: [0.7, 0, -0.7], giro: 180, dir: { pe: [-0.1, 0.07, -0.52], joelho: [0, -1, 0.35], tornozelo: 78 } })) as Pose[],
  },
  'along-panturrilha': {
    olhar: [78, 8], objetos: [{ tipo: 'parede', p: [0, 0, 0.65] }], tempos: [[2.2, 2.5], [1.8, 0.4]],
    poses: [[0.87, 0.07, 14], [0.89, -0.02, 6]].map(([y, z, i]) => ({ quadril: [0, y, z], inclina: i, pe: [0.1, 0.085, 0.3], joelho: [0, 0, 1], ponta: [0, 0, 1], mao: [0.2, 1.3, 0.56], cotovelo: [0.5, -1, 0], dedos: [0, 1, 0.1], palma: [0, 0, 1], dir: { pe: [-0.1, 0.085, -0.3], joelho: [0, 0, 1], ponta: [0, 0, 1] } })) as Pose[],
  },
  'along-peito': {
    olhar: [-32, 10], objetos: [{ tipo: 'batente', p: [0.5, 0, 0.0] }], tempos: [[2.2, 2.5], [1.8, 0.4]],
    poses: [[0.16, 16], [0.02, 0]].map(([z, g]) => ({ quadril: [0, 0.91, z], inclina: 3, giroTorax: -g, cabeca: 0, pe: [0.1, 0.085, 0.28], joelho: [0, 0, 1], ponta: [0, 0, 1], mao: [0.44, 1.6, -0.02], cotovelo: [0.6, -1, -0.3], dedos: [0, 1, 0], palma: [0, 0, 1], dir: { pe: [-0.1, 0.085, -0.2], joelho: [0, 0, 1], ponta: [0, 0, 1], mao: [-0.27, 0.82, z], cotovelo: [-0.2, 0, -1], giro: 90, dedos: undefined } })) as Pose[],
  },
  'along-toracica': {
    olhar: [-50, 34], tempos: [[2.4, 2.2], [2, 0.4]],
    poses: [
      { ...deLado, quadril: [0, 0.155, 0], inclina: 86, giroTorax: 62, cabeca: 0, pe: [-0.42, 0.075, -0.36], joelho: [-1, 0, 0.6], tornozelo: 10, ponta: undefined, mao: [-0.5, 0.05, 0.45], cotovelo: [0, 1, 0], dedos: [-1, 0, 0], palma: [0, 1, 0], dir: { pe: [-0.42, 0.21, -0.36], joelho: [-1, 0, 0.6], tornozelo: 10, mao: [0.62, 0.17, 0.5], cotovelo: [0, -1, 0], dedos: [1, 0, 0], palma: [0, 1, 0] } },
      { ...deLado, quadril: [0, 0.155, 0], inclina: 86, giroTorax: 0, cabeca: 0, pe: [-0.42, 0.075, -0.36], joelho: [-1, 0, 0.6], tornozelo: 10, ponta: undefined, mao: [-0.5, 0.05, 0.45], cotovelo: [0, 1, 0], dedos: [-1, 0, 0], palma: [0, 1, 0], dir: { pe: [-0.42, 0.21, -0.36], joelho: [-1, 0, 0.6], tornozelo: 10, mao: [-0.5, 0.12, 0.45], cotovelo: [0, 1, 0], dedos: [-1, 0, 0], palma: [0, -1, 0] } },
    ],
  },
}
