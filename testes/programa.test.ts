import { describe, expect, it } from 'vitest'
import { alternativas, EXERCICIOS, POR_ID } from '../src/data/exercicios'
import { descreverCorrida, diaDoPrograma, etapaCorrida, FIM, semanaDoPrograma, versaoCurta, volume } from '../src/data/programa'
import { diaSemana, diasEntre, hoje, segundaDaSemana, somarDias } from '../src/lib/datas'
import type { Musculo } from '../src/data/musculos'

const contatos = (d: string) => diaDoPrograma(d).itens.map(i => POR_ID.get(i.id)!).reduce((s, x, k) => s + (x.salto ? x.faixa[1] * diaDoPrograma(d).itens[k].series : 0), 0)

describe('datas', () => {
  it('atravessa mês e ano', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01')
    expect(segundaDaSemana('2027-01-03')).toBe('2026-12-28')
    expect(diaSemana('2026-12-28')).toBe(1)
    expect(hoje(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05')
  })
})
describe('catálogo', () => {
  it('ids únicos e ligações válidas', () => {
    expect(POR_ID.size).toBe(EXERCICIOS.length)
    for (const x of EXERCICIOS) {
      for (const y of [x.facil, x.dificil]) if (y) expect(POR_ID.has(y), y).toBe(true)
      expect(alternativas(x.id).some(a => a.id === x.id)).toBe(false)
    }
  })
})
describe('programa', () => {
  it('termina em 13/06/2027 e muda de fase nas datas do plano', () => {
    expect(FIM).toBe('2027-06-13')
    const f = (d: string) => diaDoPrograma(d).fase
    expect([f('2026-12-27'), f('2026-12-28'), f('2027-02-21'), f('2027-02-22'), f('2027-04-18'), f('2027-04-19'), f('2027-06-13'), f('2027-06-14')])
      .toEqual(['Semana de teste', 'Base', 'Base', 'Construção', 'Construção', 'Performance', 'Performance', 'Manutenção'])
  })
  it('todo exercício do programa existe, em todas as semanas', () => {
    for (let i = -5; i < 175; i++) for (const it of diaDoPrograma(somarDias('2026-12-28', i)).itens) { expect(POR_ID.has(it.id)).toBe(true); expect(it.series).toBeGreaterThan(0) }
  })
  it('volume semanal nas faixas do plano', () => {
    const vol = (d: string) => volume(semanaDoPrograma(d).flatMap(x => x.itens))
    const grandes: Musculo[] = ['peito', 'costas', 'quadriceps', 'posterior', 'gluteo', 'triceps', 'biceps', 'panturrilha', 'abdomen', 'ombroFrente']
    const s1 = vol('2026-12-28'), s7 = vol('2027-02-08'), s18 = vol('2027-04-26')
    for (const m of grandes) { expect(s1[m], `s1 ${m}`).toBeGreaterThanOrEqual(8); expect(s1[m], `s1 ${m}`).toBeLessThanOrEqual(15) }
    for (const m of grandes) { expect(s7[m], `s7 ${m}`).toBeGreaterThanOrEqual(8); expect(s7[m], `s7 ${m}`).toBeLessThanOrEqual(16) }
    for (const m of grandes) { expect(s18[m], `s18 ${m}`).toBeGreaterThanOrEqual(10); expect(s18[m], `s18 ${m}`).toBeLessThanOrEqual(18) }
  })
  it('semana leve reduz', () => {
    const n = (d: string) => diaDoPrograma(d).itens.reduce((s, i) => s + i.series, 0)
    expect(n('2027-01-25')).toBeLessThan(n('2027-01-18') * 0.8)
    expect(diaDoPrograma('2027-01-25').leve).toBe(true)
  })
  it('saltos vão de ~40 a ~80 contatos', () => {
    expect(contatos('2026-12-29')).toBe(42)
    expect(contatos('2027-04-20')).toBe(78)
  })
  it('com jogo, pernas ficam a 48 h ou mais, qualquer que seja o dia', () => {
    for (let j = 0; j < 7; j++) {
      const dias = Array.from({ length: 21 }, (_, i) => diaDoPrograma(somarDias('2027-02-01', i), { diaJogo: j }))
      const jogos = dias.filter(d => d.sessao === 'jogo')
      expect(jogos.length).toBe(3)
      for (const p of dias.filter(d => d.sessao.startsWith('pernas'))) for (const g of jogos) expect(Math.abs(diasEntre(p.data, g.data))).toBeGreaterThanOrEqual(2)
    }
  })
  it('jogo só muda a semana a partir de fevereiro e trocas são aplicadas', () => {
    expect(semanaDoPrograma('2027-01-20', { diaJogo: 3 }).some(d => d.sessao === 'jogo')).toBe(false)
    expect(diaDoPrograma('2026-12-28', { trocas: { flexao: 'flexao-mochila' } }).itens[0]).toMatchObject({ id: 'flexao-mochila', original: 'flexao' })
  })
  it('versão curta tem até 4 exercícios e nenhum salto', () => {
    const v = versaoCurta(diaDoPrograma('2026-12-29').itens)
    expect(v.length).toBe(4); expect(v.some(i => POR_ID.get(i.id)!.salto)).toBe(false)
  })
})
describe('corrida', () => {
  it('só avança com semana boa', () => {
    const r = (data: string, esforco: number, tipo = 'principal') => ({ data, esforco, tipo })
    expect(etapaCorrida([], '2027-01-05')).toBe(0)
    expect(etapaCorrida([r('2027-01-02', 6)], '2027-01-03')).toBe(0)
    expect(etapaCorrida([r('2027-01-02', 6)], '2027-01-04')).toBe(1)
    expect(etapaCorrida([r('2027-01-02', 9), r('2026-12-30', 3, 'leve')], '2027-01-04')).toBe(0)
    expect(descreverCorrida(0, 'principal')).toBe('8 vezes: 2 min correndo + 1 min andando')
    expect(descreverCorrida(9, 'leve')).toBe('25 min sem parar')
  })
})
