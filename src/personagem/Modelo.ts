import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Musculo } from '../data/musculos'
import { criarCasca, type Casca, type Volume } from './casca'
import type { Animacao, Pose, V3 } from './poses'

const rad = THREE.MathUtils.degToRad
const COR = {
  principal: new THREE.Color(0xe0352b), secundario: new THREE.Color(0xf2a045),
  musculo: new THREE.Color(0xd3c4b6), pele: new THREE.Color(0xc9b8a9), roupa: new THREE.Color(0x2f3b39), cabelo: new THREE.Color(0x2b2523),
}
const BRACO = 0.29, ANTE = 0.255, COXA = 0.43, CANELA = 0.42
const OMBRO: V3 = [0.202, 0.19, -0.005], QUADRIL: V3 = [0.092, -0.03, 0]
/** altura da lombar, do tórax e do pescoço acima do quadril */
const ALT = { lombar: 0.08, torax: 0.25, pescoco: 0.51 }

/** Volumes descritos só para o lado esquerdo (+X); `s` espelha. */
const espelhar = (vs: Volume[], s: 1 | -1): Volume[] =>
  s === 1 ? vs : vs.map(v => ({ ...v, p: [-v.p[0], v.p[1], v.p[2]], rot: v.rot && [v.rot[0], -v.rot[1], -v.rot[2]] }))
const doisLados = (vs: Volume[]) => [...vs, ...espelhar(vs, -1)]

const TRONCO: Volume[] = [
  { m: 'pele', p: [0, 0.33, -0.005], r: [0.168, 0.17, 0.102] },
  { m: 'pele', p: [0, 0.16, 0.0], r: [0.122, 0.16, 0.083] },
  { m: 'roupa', p: [0, 0.0, 0.0], r: [0.148, 0.105, 0.1] },
  { m: 'pele', p: [0, 0.46, -0.02], r: [0.062, 0.09, 0.056] },
  ...doisLados([
    { m: 'peito', p: [0.084, 0.383, 0.068], r: [0.102, 0.066, 0.056], rot: [-6, 18, 14] },
    { m: 'peito', p: [0.066, 0.342, 0.074], r: [0.082, 0.048, 0.05], rot: [4, 14, 2] },
    { m: 'abdomen', p: [0.031, 0.258, 0.078], r: [0.033, 0.029, 0.025] },
    { m: 'abdomen', p: [0.031, 0.206, 0.077], r: [0.032, 0.028, 0.023] },
    { m: 'abdomen', p: [0.03, 0.155, 0.075], r: [0.031, 0.028, 0.022] },
    { m: 'abdomen', p: [0.026, 0.092, 0.074], r: [0.03, 0.046, 0.022] },
    { m: 'obliquos', p: [0.092, 0.145, 0.024], r: [0.04, 0.095, 0.056], rot: [0, 0, 5] },
    { m: 'obliquos', p: [0.122, 0.262, 0.036], r: [0.032, 0.06, 0.044], rot: [18, 0, 8] },
    { m: 'costas', p: [0.112, 0.325, -0.05], r: [0.078, 0.125, 0.052], rot: [0, 0, -14] },
    { m: 'costas', p: [0.066, 0.215, -0.052], r: [0.05, 0.1, 0.036], rot: [0, 0, -24] },
    { m: 'trapezio', p: [0.036, 0.385, -0.078], r: [0.056, 0.115, 0.034], rot: [6, 0, 12] },
    { m: 'trapezio', p: [0.085, 0.46, -0.028], r: [0.108, 0.034, 0.04], rot: [0, 0, -23] },
    { m: 'lombar', p: [0.028, 0.125, -0.066], r: [0.03, 0.105, 0.03] },
    { m: 'gluteo', p: [0.068, -0.03, -0.055], r: [0.084, 0.1, 0.066], rot: [0, 0, 8] },
  ]),
]
const CABECA: Volume[] = [
  { m: 'pele', p: [0, 0.03, 0], r: [0.053, 0.13, 0.054] },
  { m: 'pele', p: [0, 0.195, 0.012], r: [0.075, 0.098, 0.093] },
  { m: 'pele', p: [0, 0.13, 0.036], r: [0.055, 0.052, 0.062] },
  { m: 'pele', p: [0, 0.172, 0.102], r: [0.012, 0.026, 0.02] },
  { m: 'pele', p: [0, 0.147, 0.094], r: [0.021, 0.007, 0.012] },
  { m: 'cabelo', p: [0, 0.222, -0.004], r: [0.08, 0.082, 0.09] },
  ...doisLados([
    { m: 'pescoco', p: [0.034, 0.035, 0.02], r: [0.024, 0.088, 0.028], rot: [-10, 0, -14] },
    { m: 'pescoco', p: [0.026, 0.04, -0.028], r: [0.028, 0.085, 0.026] },
    { m: 'pele', p: [0.076, 0.18, 0.004], r: [0.011, 0.027, 0.017] },
  ]),
]
const braco = (k: number): Volume[] => [
  { m: 'pele', p: [0, -0.14, 0], r: [0.039, 0.185, 0.038] },
  { m: 'pele', p: [0, -BRACO, 0], r: [0.037, 0.045, 0.036] },
  { m: 'ombroFrente', p: [0.002, -0.022, 0.028], r: [0.052, 0.082, 0.046], rot: [10, 0, 0] },
  { m: 'ombroLado', p: [0.026, -0.024, 0], r: [0.05, 0.092, 0.05], rot: [0, 0, 5] },
  { m: 'ombroTras', p: [0.002, -0.022, -0.028], r: [0.051, 0.08, 0.045], rot: [-10, 0, 0] },
  { m: 'biceps', p: [-0.002, -0.17 + 0.012 * k, 0.021 + 0.005 * k], r: [0.042 + 0.006 * k, 0.093 - 0.014 * k, 0.039 + 0.013 * k] },
  { m: 'triceps', p: [0.016, -0.15, -0.02], r: [0.04, 0.104, 0.043 - 0.004 * k] },
  { m: 'triceps', p: [-0.016, -0.165, -0.02], r: [0.036, 0.098, 0.041 - 0.004 * k] },
]
const ANTEBRACO: Volume[] = [
  { m: 'pele', p: [0, 0, 0], r: [0.036, 0.042, 0.036] },
  { m: 'pele', p: [0, -0.15, 0], r: [0.027, 0.14, 0.023] },
  { m: 'antebraco', p: [0.014, -0.075, 0.01], r: [0.033, 0.105, 0.034] },
  { m: 'antebraco', p: [-0.014, -0.085, 0], r: [0.029, 0.105, 0.034] },
]
const PERNA: Volume[] = [
  { m: 'pele', p: [0, -0.2, 0], r: [0.068, 0.26, 0.068] },
  { m: 'pele', p: [0, -COXA, 0.004], r: [0.047, 0.055, 0.05] },
  { m: 'quadriceps', p: [0.006, -0.2, 0.036], r: [0.048, 0.2, 0.047] },
  { m: 'quadriceps', p: [0.043, -0.225, 0.014], r: [0.041, 0.175, 0.052] },
  { m: 'quadriceps', p: [-0.029, -0.32, 0.026], r: [0.033, 0.085, 0.038] },
  { m: 'posterior', p: [0.024, -0.23, -0.034], r: [0.04, 0.18, 0.043] },
  { m: 'posterior', p: [-0.024, -0.235, -0.032], r: [0.037, 0.175, 0.041] },
  { m: 'adutor', p: [-0.043, -0.13, 0.002], r: [0.041, 0.14, 0.056] },
]
const CANELA_V: Volume[] = [
  { m: 'pele', p: [0, 0, 0.002], r: [0.046, 0.05, 0.047] },
  { m: 'pele', p: [0, -0.2, 0.004], r: [0.037, 0.24, 0.036] },
  { m: 'pele', p: [0, -CANELA, 0], r: [0.033, 0.045, 0.035] },
  { m: 'panturrilha', p: [0.021, -0.125, -0.022], r: [0.036, 0.115, 0.041] },
  { m: 'panturrilha', p: [-0.021, -0.137, -0.021], r: [0.036, 0.122, 0.041] },
]

/** As cascas são calculadas uma vez e reaproveitadas ao trocar de exercício. */
const guardadas = new Map<string, Casca>()
function casca(chave: string, fazer: () => Casca) {
  if (!guardadas.has(chave)) guardadas.set(chave, fazer())
  return guardadas.get(chave)!
}
const ESFERA = new THREE.SphereGeometry(1, 28, 20)

export class Personagem {
  raiz = new THREE.Group()
  private pecas: { malha: THREE.Mesh; c: Casca; bermuda?: (y: number) => boolean }[] = []
  private pele = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })
  private liso = new THREE.MeshStandardMaterial({ color: COR.pele, roughness: 0.6 })
  private roupa = new THREE.MeshStandardMaterial({ color: COR.roupa, roughness: 0.85 })
  private pelve = new THREE.Bone()
  private lombar = new THREE.Bone()
  private torax = new THREE.Bone()
  private pescoco = new THREE.Bone()
  private lados: { s: 1 | -1; braco: THREE.Group; ante: THREE.Group; mao: THREE.Group; coxa: THREE.Group; canela: THREE.Group; pe: THREE.Group; malhaBraco: THREE.Mesh; aberta: THREE.Group; punho: THREE.Group }[] = []
  private mochila = new THREE.Group()

  constructor() {
    this.raiz.add(this.pelve)
    this.pelve.add(this.lombar); this.lombar.position.y = ALT.lombar
    this.lombar.add(this.torax); this.torax.position.y = ALT.torax - ALT.lombar
    this.torax.add(this.pescoco); this.pescoco.position.set(0, ALT.pescoco - ALT.torax, -0.018)
    this.tronco()
    for (const s of [1, -1] as const) this.lado(s)
    this.fazerMochila()
    this.raiz.add(this.mochila)
    this.raiz.traverse(o => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false } })
    this.destacar([], [])
  }

  private solido(pai: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, pos: V3 = [0, 0, 0], escala: V3 = [1, 1, 1]) {
    const x = new THREE.Mesh(g, m); x.position.set(...pos); x.scale.set(...escala); pai.add(x); return x
  }
  private vestir(pai: THREE.Object3D, chave: string, fazer: () => Casca, bermuda?: (y: number) => boolean) {
    const c = casca(chave, fazer), g = c.geometria.clone()
    const malha = new THREE.Mesh(g, this.pele); pai.add(malha)
    this.pecas.push({ malha, c, bermuda }); return malha
  }

  private tronco() {
    const c = casca('tronco', () => criarCasca(TRONCO, -0.142, 0.55, { linhas: 150, colunas: 128, fusao: 0.016 }))
    const g = c.geometria.clone(), pos = g.getAttribute('position'), si: number[] = [], sw: number[] = []
    // a pele do tronco dobra suavemente entre quadril, lombar e tórax
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), a = THREE.MathUtils.smoothstep(y, ALT.lombar - 0.05, ALT.lombar + 0.05), b = THREE.MathUtils.smoothstep(y, ALT.torax - 0.07, ALT.torax + 0.05)
      si.push(0, 1, 2, 0); sw.push(1 - a, a * (1 - b), a * b, 0)
    }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4))
    const malha = new THREE.SkinnedMesh(g, this.pele)
    this.raiz.add(malha); this.raiz.updateMatrixWorld(true)
    malha.bind(new THREE.Skeleton([this.pelve, this.lombar, this.torax]), new THREE.Matrix4())
    this.pecas.push({ malha, c, bermuda: y => y < 0.055 })
    this.vestir(this.pescoco, 'cabeca', () => criarCasca(CABECA, -0.09, 0.31, { linhas: 100, colunas: 80, fusao: 0.012 }))
    const olho = new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: 0.3 })
    for (const s of [1, -1]) {
      this.solido(this.pescoco, ESFERA, olho, [0.029 * s, 0.187, 0.0985], [0.0095, 0.0068, 0.005])
      this.solido(this.pescoco, ESFERA, olho, [0.03 * s, 0.205, 0.0965], [0.0165, 0.0032, 0.006]).rotation.set(0, 0.28 * s, -0.08 * s)
    }
  }

  private lado(s: 1 | -1) {
    const g = () => new THREE.Group()
    const L = { s, braco: g(), ante: g(), mao: g(), coxa: g(), canela: g(), pe: g(), aberta: g(), punho: g() }
    this.raiz.add(L.braco, L.ante, L.mao, L.coxa, L.canela, L.pe)
    // osso em -Y; bíceps e quadríceps em +Z; tríceps, posterior e panturrilha em -Z
    const malhaBraco = this.vestir(L.braco, 'braco' + s, () => criarCasca(espelhar(braco(0), s), -BRACO - 0.045, 0.064, { fim: espelhar(braco(1), s) }))
    this.vestir(L.ante, 'ante' + s, () => criarCasca(espelhar(ANTEBRACO, s), -ANTE - 0.03, 0.042, { linhas: 60 }))
    this.vestir(L.coxa, 'coxa' + s, () => criarCasca(espelhar(PERNA, s), -COXA - 0.055, 0.06), y => y > -0.17)
    this.vestir(L.canela, 'canela' + s, () => criarCasca(espelhar(CANELA_V, s), -CANELA - 0.04, 0.05))
    // mão: dedos em -Y, palma em +Z
    this.solido(L.mao, ESFERA, this.liso, [0, -0.043, 0], [0.039, 0.053, 0.019])
    L.mao.add(L.aberta, L.punho)
    for (let i = 0; i < 4; i++) {
      this.solido(L.aberta, new THREE.CapsuleGeometry(0.0088, 0.055, 4, 10), this.liso, [(i - 1.5) * 0.0185, -0.11 + Math.abs(i - 1.4) * 0.005, 0.004])
      this.solido(L.punho, new THREE.CapsuleGeometry(0.0105, 0.026, 4, 10), this.liso, [(i - 1.5) * 0.0185, -0.082, 0.021]).rotation.x = 0.5
    }
    this.solido(L.aberta, new THREE.CapsuleGeometry(0.0098, 0.04, 4, 10), this.liso, [-0.044 * s, -0.052, 0.012]).rotation.z = -0.6 * s
    this.solido(L.punho, new THREE.CapsuleGeometry(0.011, 0.035, 4, 10), this.liso, [-0.022 * s, -0.056, 0.037]).rotation.z = 1.2 * s
    // tênis: ponta em +Z
    const sola = this.solido(L.pe, new THREE.CapsuleGeometry(0.043, 0.165, 6, 18), this.roupa, [0, -0.045, 0.055], [1, 1, 0.85]); sola.rotation.x = Math.PI / 2
    this.solido(L.pe, ESFERA, this.roupa, [0, -0.012, 0.022], [0.042, 0.05, 0.08])
    this.lados.push({ ...L, malhaBraco })
  }

  private fazerMochila() {
    const m = new THREE.MeshStandardMaterial({ color: 0x2f6f8f, roughness: 0.8 }), m2 = new THREE.MeshStandardMaterial({ color: 0x235670, roughness: 0.8 })
    // o topo da mochila fica em y = 0,2; as costas dela em +Z
    this.solido(this.mochila, new RoundedBoxGeometry(0.27, 0.38, 0.13, 6, 0.05), m)
    this.solido(this.mochila, new RoundedBoxGeometry(0.2, 0.17, 0.05, 5, 0.022), m2, [0, -0.07, -0.072])
    this.solido(this.mochila, new THREE.TorusGeometry(0.04, 0.009, 8, 20), m2, [0, 0.195, 0.02]).name = 'alca'
    for (const s of [1, -1]) {
      const curva = new THREE.CatmullRomCurve3([[0.075, 0.16, 0.05], [0.09, 0.2, 0.1], [0.105, 0.185, 0.21], [0.118, 0.09, 0.285], [0.125, -0.03, 0.255], [0.13, -0.12, 0.13], [0.115, -0.15, 0.05]].map(p => new THREE.Vector3(p[0] * s, p[1], p[2])))
      this.solido(this.mochila, new THREE.TubeGeometry(curva, 40, 0.012, 8), m2, [0, 0, 0]).name = 'alcas'
    }
  }

  destacar(principais: Musculo[], secundarios: Musculo[]) {
    const c = new THREE.Color()
    for (const { malha, c: k, bermuda } of this.pecas) {
      const cor = malha.geometry.getAttribute('color'), pos = malha.geometry.getAttribute('position')
      for (let i = 0; i < cor.count; i++) {
        const d = k.dono[i]
        if (d === 'cabelo' || d === 'roupa') c.copy(COR[d])
        else if (d !== 'pele' && principais.includes(d)) c.copy(COR.principal)
        else if (d !== 'pele' && secundarios.includes(d)) c.copy(COR.secundario)
        else if (d === 'gluteo' || bermuda?.(pos.getY(i))) c.copy(COR.roupa)
        else c.copy(d === 'pele' ? COR.pele : COR.musculo)
        c.multiplyScalar(1 - 0.3 * k.sulco[i])
        cor.setXYZ(i, c.r, c.g, c.b)
      }
      cor.needsUpdate = true
    }
  }

  /** Dois ossos a partir de `de` até `ate`, com a articulação apontando para `polo`. `frente`: +1 joelho, -1 cotovelo. */
  private membro(cima: THREE.Group, baixo: THREE.Group, de: THREE.Vector3, ate: THREE.Vector3, polo: THREE.Vector3, a: number, b: number, frente: 1 | -1) {
    const dir = ate.clone().sub(de)
    const d = THREE.MathUtils.clamp(dir.length(), Math.abs(a - b) + 0.01, a + b - 0.001)
    dir.normalize()
    const lado = polo.clone().addScaledVector(dir, -polo.dot(dir)).normalize()
    const cos = (a * a + d * d - b * b) / (2 * a * d)
    const meio = de.clone().addScaledVector(dir, a * cos).addScaledVector(lado, a * Math.sqrt(Math.max(0, 1 - cos * cos)))
    const fim = de.clone().addScaledVector(dir, d)
    const orientar = (g: THREE.Group, p: THREE.Vector3, q: THREE.Vector3) => {
      const y = p.clone().sub(q).normalize()
      const z = lado.clone().multiplyScalar(frente); z.addScaledVector(y, -z.dot(y)).normalize()
      const x = new THREE.Vector3().crossVectors(y, z)
      g.position.copy(p); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))
    }
    orientar(cima, de, meio); orientar(baixo, meio, fim)
    return { fim, dobra: 1 - d / (a + b) }
  }

  posar(p: Pose, an: Pick<Animacao, 'mochila' | 'punho' | 'bagagem'> = {}) {
    this.pelve.position.set(...p.quadril)
    this.pelve.rotation.set(rad(p.inclina), rad(p.torcao ?? 0), 0)
    this.lombar.rotation.x = rad(p.coluna ?? 0)
    this.torax.rotation.set(rad(p.peito ?? 0), rad(p.giroTorax ?? 0), 0)
    this.pescoco.rotation.x = rad(p.cabeca ?? 0)
    this.raiz.updateMatrixWorld(true)
    const inv = this.raiz.matrixWorld.clone().invert()
    for (const L of this.lados) {
      const proprio = L.s === -1 && p.dir ? p.dir : undefined
      // o que não foi descrito para o lado direito é espelhado do esquerdo
      const v = (k: 'mao' | 'pe' | 'cotovelo' | 'joelho' | 'dedos' | 'palma' | 'ponta' | 'cima') =>
        proprio?.[k] ? new THREE.Vector3(...proprio[k]!) : p[k] ? new THREE.Vector3(p[k]![0] * L.s, p[k]![1], p[k]![2]) : undefined
      const n = (k: 'giro' | 'dobraMao' | 'tornozelo') => proprio?.[k] ?? p[k]
      const local = (o: THREE.Object3D, a: V3) => o.localToWorld(new THREE.Vector3(a[0] * L.s, a[1], a[2])).applyMatrix4(inv)
      let mao = v('mao')!
      if (proprio ? proprio.maoNoTorax ?? p.maoNoTorax : p.maoNoTorax) mao = this.torax.localToWorld(mao).applyMatrix4(inv)
      const m = this.membro(L.braco, L.ante, local(this.torax, OMBRO), mao, v('cotovelo')!, BRACO, ANTE, -1)
      L.malhaBraco.morphTargetInfluences![0] = THREE.MathUtils.clamp(m.dobra * 1.6, 0, 1)
      L.aberta.visible = !an.punho; L.punho.visible = !!an.punho
      const q = this.membro(L.coxa, L.canela, local(this.pelve, QUADRIL), v('pe')!, v('joelho')!, COXA, CANELA, 1)
      // mão: dedos em -Y, palma em +Z; sem direção explícita, segue o antebraço
      L.mao.position.copy(m.fim)
      const dedos = v('dedos')
      if (dedos && n('giro') === undefined) {
        const y = dedos.normalize().negate(), z = v('palma')!; z.addScaledVector(y, -z.dot(y)).normalize()
        L.mao.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z))
      } else L.mao.quaternion.copy(L.ante.quaternion).multiply(girar('y', -L.s * (n('giro') ?? 90))).multiply(girar('x', -(n('dobraMao') ?? 0)))
      // pé: ponta em +Z, sola em -Y; `tornozelo` segue a canela (0 = pé em ângulo reto, positivo = ponta esticada)
      L.pe.position.copy(q.fim)
      const t = n('tornozelo')
      if (t !== undefined) L.pe.quaternion.copy(L.canela.quaternion).multiply(girar('x', t))
      else {
        const f = v('ponta')!.normalize(), cima = v('cima') ?? (Math.abs(f.y) > 0.7 ? new THREE.Vector3(0, 0, f.y > 0 ? -1 : 1) : new THREE.Vector3(0, 1, 0))
        const up = cima.addScaledVector(f, -cima.dot(f)).normalize()
        L.pe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, f), up, f))
      }
    }
    const onde = an.mochila, b = p.bagagem ?? an.bagagem ?? {}
    this.mochila.visible = !!onde
    if (onde === 'costas' || onde === 'peito') {
      this.mochila.position.copy(this.torax.localToWorld(onde === 'costas' ? new THREE.Vector3(0, 0.06, -0.19) : new THREE.Vector3(0, 0.05, 0.185)).applyMatrix4(inv))
      this.torax.getWorldQuaternion(this.mochila.quaternion)
    } else if (onde) {
      const [a, d] = this.lados.map(l => l.mao.position)
      if (onde === 'fixa') this.mochila.position.set(0, 0, 0)
      else if (onde === 'maoE') this.mochila.position.copy(a)
      else this.mochila.position.copy(a).add(d).multiplyScalar(0.5)
      this.mochila.position.add(new THREE.Vector3(...(b.p ?? [0, -0.255, 0])))
      this.mochila.quaternion.copy(girar('x', b.gira ?? 0))
    }
    for (const o of this.mochila.children) if (o.name === 'alcas') o.visible = onde === 'costas'
    this.raiz.updateMatrixWorld(true)
  }

  /** mãos esquerda e direita, onde os acessórios são presos */
  get maos() { return this.lados.map(l => l.mao) }
  get pes() { return this.lados.map(l => l.pe) }
  /** pontos extremos do corpo, para enquadrar a câmera */
  extremos(): THREE.Vector3[] {
    const w = (o: THREE.Object3D, y: number, z = 0) => o.localToWorld(new THREE.Vector3(0, y, z))
    return [w(this.pescoco, 0.3), w(this.pescoco, 0.1), w(this.pelve, 0), ...this.lados.flatMap(l => [w(l.mao, -0.12), w(l.pe, -0.07, 0.15), w(l.pe, -0.07, -0.05), w(l.canela, 0), w(l.ante, 0)]), ...(this.mochila.visible ? [w(this.mochila, 0.2), w(this.mochila, -0.2)] : [])]
  }

  liberar() { this.raiz.traverse(o => { if (o instanceof THREE.Mesh) { if (o.geometry !== ESFERA) o.geometry.dispose(); (o.material as THREE.Material).dispose() } }) }
}

const girar = (eixo: 'x' | 'y', graus: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(+(eixo === 'x'), +(eixo === 'y'), 0), rad(graus))

/** Mistura duas poses campo a campo. Número ausente vale 0; direção ausente usa a da outra pose. */
export function interpolar<T>(a: T, b: T, t: number): T {
  if (typeof a === 'number' || typeof b === 'number') { const x = (a as number) ?? 0, y = (b as number) ?? 0; return (x + (y - x) * t) as T }
  if (a == null || b == null) return a ?? b
  if (Array.isArray(a)) return a.map((x, i) => interpolar(x, (b as unknown[])[i], t)) as T
  if (typeof a === 'object') {
    const o: Record<string, unknown> = {}
    for (const k of new Set([...Object.keys(a), ...Object.keys(b as object)])) o[k] = interpolar((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], t)
    return o as T
  }
  return t < 0.5 ? a : b
}
