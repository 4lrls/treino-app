import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Musculo } from '../data/musculos'
import { interpolar, Personagem } from './Modelo'
import { ANIMACOES } from './poses'

export default function Palco({ id, principais, secundarios, nome }: { id: string; principais: Musculo[]; secundarios: Musculo[]; nome: string }) {
  const caixa = useRef<HTMLDivElement>(null)
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [tocando, setTocando] = useState(!reduzido)
  const [vel, setVel] = useState(1)
  const [erro, setErro] = useState(false)
  const estado = useRef({ tocando, vel, t: 0 })
  estado.current.tocando = tocando; estado.current.vel = vel

  useEffect(() => {
    const el = caixa.current!, an = ANIMACOES[id]
    let r: THREE.WebGLRenderer
    try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { setErro(true); return }
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true
    el.appendChild(r.domElement)
    const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 30)
    const alvo = new THREE.Vector3(...an.camera.para), de = new THREE.Vector3(...an.camera.de)
    const ctl = new OrbitControls(cam, r.domElement)
    ctl.target.copy(alvo); ctl.enablePan = false; ctl.enableZoom = false; ctl.maxPolarAngle = 1.52; ctl.minPolarAngle = 0.3
    r.domElement.style.touchAction = 'pan-y'
    cena.add(new THREE.HemisphereLight(0xffffff, 0x8a948c, 1.7))
    const sol = new THREE.DirectionalLight(0xffffff, 2.6); sol.position.set(1.6, 3.4, 2.2); sol.castShadow = true
    sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 8 }); sol.shadow.radius = 5; sol.shadow.normalBias = 0.02
    const contra = new THREE.DirectionalLight(0xffffff, 1.1); contra.position.set(-2, 1.6, -2.4)
    cena.add(sol, contra)
    const chao = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 2.2), new THREE.MeshStandardMaterial({ color: 0x5b7f6d, roughness: 0.95 }))
    chao.position.y = -0.01; chao.receiveShadow = true; cena.add(chao)
    const p = new Personagem(); p.destacar(principais, secundarios); cena.add(p.raiz)

    let dir = de.clone().sub(alvo)
    const medir = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return
      r.setSize(w, h); cam.aspect = w / h
      // em tela estreita, afasta para caber na largura
      dir = cam.position.lengthSq() ? cam.position.clone().sub(alvo) : dir
      cam.position.copy(alvo).add(dir.setLength(de.distanceTo(alvo) * Math.max(1, 1.15 / cam.aspect)))
      cam.updateProjectionMatrix()
    }
    const obs = new ResizeObserver(medir); obs.observe(el); medir()

    const total = an.tempos.reduce((s, x) => s + x.ate + x.pausa, 0)
    let antes = performance.now(), quadro = 0
    const passo = (agora: number) => {
      const s = estado.current, dt = Math.min(0.1, (agora - antes) / 1000); antes = agora
      if (s.tocando) s.t += dt * s.vel
      let t = s.t % total, i = 0
      while (t > an.tempos[i].ate + an.tempos[i].pausa) { t -= an.tempos[i].ate + an.tempos[i].pausa; i = (i + 1) % an.tempos.length }
      const x = Math.min(1, t / an.tempos[i].ate), suave = x * x * (3 - 2 * x)
      p.posar(interpolar(an.poses.at(i - 1)!, an.poses[i], suave), an.mochila, an.punho)
      ctl.update(); r.render(cena, cam); quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => { cancelAnimationFrame(quadro); obs.disconnect(); ctl.dispose(); p.liberar(); r.dispose(); r.domElement.remove() }
  }, [id]) // músculos dependem só do id

  if (erro) return <p className="nota">Este navegador não conseguiu abrir o 3D. O passo a passo abaixo continua valendo.</p>
  return (
    <div className="palco">
      <div ref={caixa} className="cena" role="img" aria-label={`Animação: ${nome}`} />
      <div className="controles">
        <button onClick={() => setTocando(!tocando)}>{tocando ? 'Pausar' : 'Tocar'}</button>
        <button aria-pressed={vel !== 1} onClick={() => setVel(vel === 1 ? 0.4 : 1)}>Lento</button>
        <span>Arraste para girar</span>
      </div>
    </div>
  )
}
