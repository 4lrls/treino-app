import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { interpolar, Personagem } from './Modelo'
import type { Animacao } from './poses'

/** Personagem, acessórios e luz de um movimento. Serve ao app e às prévias de teste. */
export class Cenario {
  cena = new THREE.Scene()
  p = new Personagem()
  alvo = new THREE.Vector3()
  raio = 1
  private tiras: THREE.Mesh[] = []
  private toalha?: THREE.Mesh
  private descartar: { dispose(): void }[] = []

  constructor(private an: Animacao) {
    const { cena } = this
    cena.add(new THREE.HemisphereLight(0xffffff, 0x8a948c, 1.7))
    const sol = new THREE.DirectionalLight(0xffffff, 2.6), frente = Math.abs(an.olhar[0]) > 95 ? -1 : 1
    sol.position.set(an.olhar[0] < 0 ? -1.8 : 1.8, 3.6, 2.2 * frente); sol.castShadow = true
    sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -1.8, right: 1.8, top: 2.2, bottom: -1.8, near: 0.5, far: 9 }); sol.shadow.radius = 5; sol.shadow.normalBias = 0.02
    const contra = new THREE.DirectionalLight(0xffffff, 1.1); contra.position.set(-2, 1.6, -2.4 * frente)
    cena.add(sol, contra, this.p.raiz)
    this.caixa([an.semTapete ? 2.4 : 1, 0.02, an.semTapete ? 1.2 : 2.2], [0, -0.01, 0], an.semTapete ? 0xaeb6ae : 0x5b7f6d, 0.004)
    for (const o of an.objetos ?? []) this.objeto(o)
    if (an.halteres) this.halteres()
    if (an.elastico) {
      const g = this.guardar(new THREE.CylinderGeometry(0.007, 0.007, 1, 10)), m = this.cor(0xc23a6b)
      this.tiras = [0, 1].map(() => { const t = new THREE.Mesh(g, m); t.castShadow = true; cena.add(t); return t })
    }
    if (an.toalha) this.toalha = this.caixa([0.38, 0.015, 0.26], [0, 0.01, 0], 0xf0e6d2, 0.006)
    this.enquadrar()
  }

  private guardar<T extends { dispose(): void }>(x: T) { this.descartar.push(x); return x }
  private cor(c: number) { return this.guardar(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })) }
  private caixa(t: [number, number, number], p: [number, number, number], cor: number, raio = 0.015) {
    const m = new THREE.Mesh(this.guardar(new RoundedBoxGeometry(...t, 3, Math.min(raio, ...t.map(x => x / 2.1)))), this.cor(cor))
    m.position.set(...p); m.castShadow = m.receiveShadow = true; this.cena.add(m); return m
  }
  private objeto({ tipo, p: [x, , z] }: NonNullable<Animacao['objetos']>[number]) {
    const madeira = 0xa9825a, clara = 0xd3d6cd
    if (tipo === 'banco') {
      this.caixa([0.5, 0.05, 0.36], [x, 0.43, z], madeira)
      for (const a of [-0.21, 0.21]) for (const b of [-0.14, 0.14]) this.caixa([0.04, 0.41, 0.04], [x + a, 0.205, z + b], 0x7d5f40, 0.008)
    } else if (tipo === 'degrau') this.caixa([0.5, 0.16, 0.26], [x, 0.08, z], madeira)
    else if (tipo === 'parede') this.caixa(Math.abs(x) > Math.abs(z) ? [0.06, 2.1, 1.4] : [1.4, 2.1, 0.06], [x, 1.05, z], clara, 0.01)
    else if (tipo === 'porta') { this.caixa([0.86, 2.08, 0.05], [x, 1.04, z], madeira, 0.01); this.caixa([0.1, 0.025, 0.05], [x + 0.35, 1, z - 0.05], 0x55605a) }
    else this.caixa([0.12, 2.1, 0.1], [x, 1.05, z + 0.09], madeira, 0.01)
  }
  private halteres() {
    const barra = this.guardar(new THREE.CylinderGeometry(0.013, 0.013, 0.16, 14)), peso = this.guardar(new THREE.CylinderGeometry(0.042, 0.042, 0.052, 6)), m = this.cor(0x3d4a58)
    for (const mao of this.an.halteres === 'E' ? [this.p.maos[0]] : this.p.maos) {
      const g = new THREE.Group(); g.add(new THREE.Mesh(barra, m))
      for (const s of [-1, 1]) { const d = new THREE.Mesh(peso, m); d.position.y = 0.082 * s; g.add(d) }
      g.traverse(o => { o.castShadow = true }); g.rotation.z = Math.PI / 2; g.position.set(0, -0.075, 0.028); mao.add(g)
    }
  }
  /** olha o movimento inteiro uma vez para a câmera nunca cortar o corpo */
  private enquadrar() {
    const caixa = new THREE.Box3()
    for (const p of this.an.poses) { this.p.posar(p, this.an); for (const v of this.p.extremos()) caixa.expandByPoint(v) }
    if (this.an.objetos) caixa.expandByPoint(new THREE.Vector3(0, 0, 0))
    caixa.getCenter(this.alvo); this.raio = caixa.getSize(new THREE.Vector3()).length() / 2
  }
  get direcao() { const [a, h] = this.an.olhar.map(THREE.MathUtils.degToRad); return new THREE.Vector3(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)) }
  /** distância para a esfera do movimento caber na tela */
  distancia(cam: THREE.PerspectiveCamera) {
    const v = THREE.MathUtils.degToRad(cam.fov / 2), h = Math.atan(Math.tan(v) * cam.aspect)
    return (this.raio * 0.98) / Math.sin(Math.min(v, h))
  }

  get duracao() { return this.an.tempos.reduce((s, [a, b]) => s + a + b, 0) }
  /** põe o personagem no instante t (segundos) */
  instante(t: number) {
    const { tempos, poses } = this.an
    t %= this.duracao
    let i = 0
    while (i < tempos.length - 1 && t > tempos[i][0] + tempos[i][1]) { t -= tempos[i][0] + tempos[i][1]; i++ }
    const x = Math.min(1, t / tempos[i][0])
    this.posar(interpolar(poses.at(i - 1)!, poses[i], x * x * (3 - 2 * x)))
  }
  pose(i: number) { this.posar(this.an.poses[i]) }
  private posar(q: Animacao['poses'][number]) {
    this.p.posar(q, this.an)
    this.tiras.forEach((t, i) => {
      const a = new THREE.Vector3(...this.an.elastico![i]), b = this.p.maos[i].localToWorld(new THREE.Vector3(0, -0.07, 0.025)), d = b.clone().sub(a)
      t.position.copy(a).addScaledVector(d, 0.5); t.scale.y = d.length(); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
    })
    if (this.toalha) this.toalha.position.z = this.p.pes[0].position.z
  }
  liberar() { this.p.liberar(); this.descartar.forEach(x => x.dispose()) }
}
