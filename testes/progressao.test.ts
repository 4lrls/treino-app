import { expect, it } from 'vitest'
import { exercicio } from '../src/data/exercicios'
import { sugestao } from '../src/lib/progressao'
const s = (reps: number, carga = 0) => ({ reps, carga, reserva: 2 })
it('primeira vez', () => expect(sugestao(exercicio('flexao'))).toContain('8 a 20'))
it('topo sem carga pede variação', () => expect(sugestao(exercicio('flexao'), [s(20), s(21)])).toContain('mais difícil'))
it('topo com carga sobe peso', () => {
  expect(sugestao(exercicio('remada'), [s(20, 6), s(20, 6)])).toContain('7 kg')
  expect(sugestao(exercicio('remada'), [s(20, 12)])).toContain('14 kg')
})
it('no meio soma repetição', () => expect(sugestao(exercicio('remada'), [s(12, 6), s(10, 6)])).toContain('Mantenha 6 kg'))
it('abaixo da faixa alivia', () => expect(sugestao(exercicio('remada'), [s(12, 6), s(5, 6)])).toContain('Tire 1 a 2 kg'))
it('salto não progride por falha', () => expect(sugestao(exercicio('pogo'), [s(10)])).toContain('qualidade'))
