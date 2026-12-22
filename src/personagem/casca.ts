import * as THREE from 'three'
import type { Musculo } from '../data/musculos'
import type { V3 } from './poses'

/** Um volume do corpo: elipsoide com centro, raios e rotação (graus). */
export interface Volume { m: Musculo | 'pele' | 'roupa' | 'cabelo'; p: V3; r: V3; rot?: V3 }
export interface Casca { geometria: THREE.BufferGeometry; dono: Volume['m'][]; sulco: Float32Array }

const rad = Math.PI / 180

/** Tira o serrilhado entre músculos: cada ponto adota o dono mais comum na vizinhança. */
function alisar(dono: Volume['m'][], linhas: number, colunas: number) {
  const larg = colunas + 1
  for (let passada = 0; passada < 6; passada++) {
    const novo = dono.slice()
    for (let i = 0; i <= linhas; i++) for (let j = 0; j <= colunas; j++) {
      const n = new Map<Volume['m'], number>()
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
        const l = i + a; if (l < 0 || l > linhas) continue
        const d = dono[l * larg + ((j + b + colunas) % colunas)]; n.set(d, (n.get(d) ?? 0) + 1)
      }
      const atual = dono[i * larg + j]; let melhor = atual, q = n.get(atual) ?? 0
      for (const [d, x] of n) if (x > q) { melhor = d; q = x }
      novo[i * larg + j] = melhor
    }
    dono = novo
  }
  return dono
}

/**
 * Funde vários elipsoides em uma pele contínua. De cada altura Y saem raios em volta do eixo;
 * cada raio para na superfície mais externa. Funciona porque membros e tronco são "estrelados" em torno do eixo.
 */
export function criarCasca(vols: Volume[], y0: number, y1: number, op: { linhas?: number; colunas?: number; fusao?: number; eixoZ?: number; fim?: Volume[] } = {}): Casca {
  const { linhas = 90, colunas = 84, fusao = 0.012, eixoZ = 0 } = op
  const preparar = (vs: Volume[]) => vs.map(v => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...((v.rot ?? [0, 0, 0]).map(x => x * rad) as V3))).invert()
    return { ...v, e: new THREE.Matrix4().makeRotationFromQuaternion(q).elements }
  })
  type Pronto = ReturnType<typeof preparar>
  let perto = 0, d1 = 0, d2 = 0
  const dist = (vs: Pronto, x: number, y: number, z: number) => {
    d1 = 1e9; d2 = 1e9
    let s = 1e9
    for (let i = 0; i < vs.length; i++) {
      const { p, r, e } = vs[i], a = x - p[0], b = y - p[1], c = z - p[2]
      const u = (e[0] * a + e[4] * b + e[8] * c) / r[0], v = (e[1] * a + e[5] * b + e[9] * c) / r[1], w = (e[2] * a + e[6] * b + e[10] * c) / r[2]
      const k0 = Math.hypot(u, v, w), k1 = Math.hypot(u / r[0], v / r[1], w / r[2])
      const d = k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1
      if (d < d1) { if (vs[i].m !== vs[perto]?.m) d2 = d1; d1 = d; perto = i } else if (d < d2 && vs[i].m !== vs[perto].m) d2 = d
      const h = Math.max(fusao - Math.abs(s - d), 0) / fusao
      s = Math.min(s, d) - (h * h * fusao) / 4
    }
    return s
  }
  const malha = (vs: Pronto) => {
    const pos: number[] = [], nor: number[] = [], dono: Volume['m'][] = [], sulco: number[] = []
    for (let i = 0; i <= linhas; i++) {
      const y = y0 + ((y1 - y0) * (1 - Math.cos((Math.PI * i) / linhas))) / 2 // mais linhas nas pontas
      for (let j = 0; j <= colunas; j++) {
        const t = (j / colunas) * Math.PI * 2, sx = Math.sin(t), cz = Math.cos(t)
        let R = 0.32
        for (let n = 0; n < 40 && R > 0; n++) { const d = dist(vs, sx * R, y, cz * R + eixoZ); if (d < 0.0004) break; R -= Math.max(d * 0.8, 0.0004) }
        R = Math.max(R, 0)
        const x = sx * R, z = cz * R + eixoZ, h = 0.002
        const n = new THREE.Vector3(dist(vs, x + h, y, z) - dist(vs, x - h, y, z), dist(vs, x, y + h, z) - dist(vs, x, y - h, z), dist(vs, x, y, z + h) - dist(vs, x, y, z - h)).normalize()
        dist(vs, x, y, z)
        pos.push(x, y, z); nor.push(n.x, n.y, n.z); dono.push(vs[perto].m)
        sulco.push(1 - Math.min(1, Math.max(0, (d2 - d1) / 0.006)))
      }
    }
    return { pos, nor, dono: alisar(dono, linhas, colunas), sulco }
  }
  const a = malha(preparar(vols)), g = new THREE.BufferGeometry(), idx: number[] = []
  for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) {
    const k = i * (colunas + 1) + j, l = k + colunas + 1
    idx.push(k, k + 1, l, l, k + 1, l + 1)
  }
  g.setIndex(idx)
  g.setAttribute('position', new THREE.Float32BufferAttribute(a.pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(a.nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(a.pos.length), 3))
  if (op.fim) {
    const b = malha(preparar(op.fim))
    g.morphAttributes.position = [new THREE.Float32BufferAttribute(b.pos, 3)]
    g.morphAttributes.normal = [new THREE.Float32BufferAttribute(b.nor, 3)]
  }
  return { geometria: g, dono: a.dono, sulco: new Float32Array(a.sulco) }
}
