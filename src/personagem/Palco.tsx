import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Musculo } from '../data/musculos'
import { Cenario } from './Cenario'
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
    const c = new Cenario(an), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 40)
    c.p.destacar(principais, secundarios)
    const ctl = new OrbitControls(cam, r.domElement)
    ctl.target.copy(c.alvo); ctl.enablePan = false; ctl.enableZoom = false; ctl.maxPolarAngle = 1.52; ctl.minPolarAngle = 0.3
    r.domElement.style.touchAction = 'pan-y'
    let dir = c.direcao
    const medir = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return
      r.setSize(w, h); cam.aspect = w / h
      if (cam.position.lengthSq()) dir = cam.position.clone().sub(c.alvo).normalize()
      cam.position.copy(c.alvo).addScaledVector(dir, c.distancia(cam)); cam.updateProjectionMatrix()
    }
    const obs = new ResizeObserver(medir); obs.observe(el); medir()
    let antes = performance.now(), quadro = 0
    const passo = (agora: number) => {
      const s = estado.current, dt = Math.min(0.1, (agora - antes) / 1000); antes = agora
      if (s.tocando) s.t += dt * s.vel
      c.instante(s.t); ctl.update(); r.render(c.cena, cam); quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => { cancelAnimationFrame(quadro); obs.disconnect(); ctl.dispose(); c.liberar(); r.dispose(); r.domElement.remove() }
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
