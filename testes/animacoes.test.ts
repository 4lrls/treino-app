import * as THREE from 'three'
import { expect, it } from 'vitest'
import { EXERCICIOS } from '../src/data/exercicios'
import { MOBILIDADE } from '../src/data/mobilidade'
import { Cenario } from '../src/personagem/Cenario'
import { ANIMACOES } from '../src/personagem/poses'

it('todo exercício e alongamento tem animação', () => {
  for (const x of [...EXERCICIOS, ...MOBILIDADE]) expect(ANIMACOES[x.id], x.id).toBeTruthy()
  for (const a of Object.values(ANIMACOES)) expect(a.poses.length).toBe(a.tempos.length)
})
it('no movimento inteiro: sem valor inválido, sem atravessar o chão e sem salto brusco', () => {
  const erros: string[] = []
  for (const [id, an] of Object.entries(ANIMACOES)) {
    const c = new Cenario(an), ponto = (o: THREE.Object3D, y: number) => o.localToWorld(new THREE.Vector3(0, y, 0)), passo = 0.03
    let antes: THREE.Vector3[] | undefined, pior = 0, baixo = 1
    for (let t = 0; t < c.duracao + passo; t += passo) {
      c.instante(t)
      const ps = [...c.p.maos.map(m => ponto(m, -0.05)), ...c.p.pes.map(p => ponto(p, 0))]
      for (const p of ps) { if (![p.x, p.y, p.z].every(Number.isFinite)) erros.push(`${id}: inválido`); baixo = Math.min(baixo, p.y) }
      antes?.forEach((a, i) => { pior = Math.max(pior, a.distanceTo(ps[i]) / passo) }); antes = ps
    }
    if (baixo < 0.015) erros.push(`${id}: abaixo do chão (${baixo.toFixed(3)})`)
    if (pior > 6.5) erros.push(`${id}: ${pior.toFixed(1)} m/s`)
    c.liberar()
  }
  expect(erros).toEqual([])
}, 40000)
