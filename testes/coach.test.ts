import { describe, expect, it } from 'vitest'
import { ALIMENTO, ALIMENTOS, PRONTAS } from '../src/data/alimentos'
import { diaDoPrograma, segmentos } from '../src/data/programa'
import { conselhos, pesoSemanal, resumo, ritmos, type Historico } from '../src/lib/coach'
import { somarDias } from '../src/lib/datas'
import { metas, somar } from '../src/lib/nutricao'

const vazio = (): Historico => ({ peso: [], medidas: [], exercicio: [], corrida: [], dor: [], bemestar: [], refeicao: [] })
/** 3 pesagens por semana a partir de 28/12, uma média por item */
const pesos = (kg: number[]) => kg.flatMap((k, i) => [0, 2, 4].map((d, j) => ({ data: somarDias('2026-12-28', i * 7 + d), dados: { kg: k + (j - 1) * 0.3 } })))
const ids = (h: Historico, hoje: string, p = {}, s = 4) => conselhos(h, hoje, p, s).map(c => c.id)
const treino = (data: string, ex: string, reps: number, carga = 0) => ({ data, dados: { exercicio: ex, series: [{ reps, carga, reserva: 2 }, { reps, carga, reserva: 2 }] } })

describe('metas', () => {
  it('batem com a conta feita à mão para uma pessoa fictícia', () => {
    const m = metas(80, 185, 40) // 1761,25 × 1,6 = 2818; × 1,12 = 3156
    expect([m.manutencao, m.kcal, m.prot, m.gord, m.agua]).toEqual([2818, 3150, 145, 90, 3000])
    expect(Math.abs(m.prot * 4 + m.carb * 4 + m.gord * 9 - m.kcal)).toBeLessThan(25)
    expect(metas(80, 185, 40, 150).kcal - m.kcal).toBe(150)
  })
})
describe('alimentos', () => {
  it('calorias coerentes com os macros e ids únicos', () => {
    expect(ALIMENTO.size).toBe(ALIMENTOS.length)
    for (const a of ALIMENTOS) expect(Math.abs(a.prot * 4 + a.carb * 4 + a.gord * 9 - a.kcal), a.nome).toBeLessThan(Math.max(25, a.kcal * 0.2))
  })
  it('refeições prontas existem e um dia com 4 chega perto da meta', () => {
    for (const p of PRONTAS) for (const [id] of p.itens) expect(ALIMENTO.has(id), p.nome).toBe(true)
    const m = (t: string) => { const v = PRONTAS.filter(p => p.tipo === t).map(p => somar(p.itens)); return { kcal: v.reduce((s, x) => s + x.kcal, 0) / v.length, prot: v.reduce((s, x) => s + x.prot, 0) / v.length } }
    const kcal = m('cafe').kcal + 2 * m('almoco').kcal + m('lanche').kcal, prot = m('cafe').prot + 2 * m('almoco').prot + m('lanche').prot
    expect(kcal).toBeGreaterThan(2200); expect(prot).toBeGreaterThan(95)
  })
})
describe('coach: peso', () => {
  it('exige 3 pesagens e ignora a semana em curso', () => {
    expect(pesoSemanal(pesos([80, 80.2]), '2027-01-08').length).toBe(1)
    expect(pesoSemanal(pesos([80]).slice(1), '2027-01-08').length).toBe(0)
  })
  it('semana faltando divide o ritmo pelo tempo real', () => expect(ritmos([{ semana: '2026-12-28', kg: 100 }, { semana: '2027-01-11', kg: 101 }])[0].pct).toBeCloseTo(0.5))
  it('parado por 2 semanas pede mais comida; ajuste recente espera', () => {
    const h = { ...vazio(), peso: pesos([80, 80.05, 80.1]) }
    expect(ids(h, '2027-01-19')).toContain('mais-kcal')
    expect(ids(h, '2027-01-19', { ajusteEm: '2027-01-18' })).not.toContain('mais-kcal')
  })
  it('no ritmo certo não mexe', () => expect(ids({ ...vazio(), peso: pesos([80, 80.25, 80.55]) }, '2027-01-19')).toContain('peso-ok'))
  it('rápido só corta comida se a cintura subiu', () => {
    const h = { ...vazio(), peso: pesos([80, 80.7, 81.4, 82.1]) }, med = (a: number, b: number) => [{ data: '2027-01-04', dados: { cintura: a } }, { data: '2027-01-20', dados: { cintura: b } }]
    expect(ids(h, '2027-01-26')).toContain('medir-cintura')
    expect(ids({ ...h, medidas: med(90, 91.5) }, '2027-01-26')).toContain('menos-kcal')
    expect(ids({ ...h, medidas: med(90, 90) }, '2027-01-26')).not.toContain('menos-kcal')
  })
  it('pesagens antigas pedem novas', () => expect(ids({ ...vazio(), peso: pesos([80, 80, 80]) }, '2027-04-01')).toEqual(['pesar']))
})
describe('coach: treino', () => {
  const queda = ['flexao', 'remada'].flatMap(e => [15, 13, 11].map((r, i) => treino(somarDias('2027-01-04', i * 7), e, r)))
  const be = (sono: number, d: number) => [0, 1, 2].map(i => ({ data: somarDias('2027-01-17', i), dados: { sono, disposicao: d } }))
  it('queda com sono ruim sugere semana leve, uma vez', () => {
    expect(ids({ ...vazio(), exercicio: queda, bemestar: be(5.5, 2) }, '2027-01-19')).toContain('leve')
    expect(ids({ ...vazio(), exercicio: queda, bemestar: be(5.5, 2) }, '2027-01-19', { semanaLeve: '2027-01-18' })).not.toContain('leve')
    expect(ids({ ...vazio(), exercicio: queda, bemestar: be(8, 4) }, '2027-01-19')).toContain('queda')
  })
  it('dor repetida pede profissional', () => {
    const dor = ['2027-01-10', '2027-01-15'].map(data => ({ data, dados: { exercicio: 'pike', nota: '' } }))
    expect(conselhos({ ...vazio(), dor }, '2027-01-19', {}, 4)[0].titulo).toContain('profissional')
    expect(conselhos({ ...vazio(), dor: dor.slice(1) }, '2027-01-19', {}, 4)[0].titulo).toContain('troque')
  })
  it('série extra só com força subindo, descanso bom e limite', () => {
    const sobe = [10, 11, 12].map((r, i) => treino(somarDias('2027-02-01', i * 7), 'rosca-mochila', r, 6)), b = [0, 1, 2].map(i => ({ data: somarDias('2027-02-14', i), dados: { sono: 8, disposicao: 4 } }))
    const h = { ...vazio(), exercicio: sobe, bemestar: b }
    expect(ids(h, '2027-02-16', {}, 8)).toContain('extra-rosca-mochila')
    expect(ids(h, '2027-02-16', { extras: { 'rosca-mochila': 2 } }, 8)).not.toContain('extra-rosca-mochila')
    expect(ids({ ...h, bemestar: [] }, '2027-02-16', {}, 8)).not.toContain('extra-rosca-mochila')
  })
  it('ajustes aceitos mudam o programa só onde devem', () => {
    const n = (op: object, d = '2027-01-04') => diaDoPrograma(d, op).itens.reduce((s, i) => s + i.series, 0)
    expect(n({ extras: { 'rosca-mochila': 1 } })).toBe(n({}) + 1)
    expect(n({ semanaLeve: '2027-01-04' })).toBeLessThan(n({})); expect(n({ semanaLeve: '2027-01-04' }, '2027-01-11')).toBe(n({}, '2027-01-11'))
  })
  it('resumo funciona vazio e com dados', () => {
    expect(resumo(vazio(), '2027-01-19', { diaJogo: null, trocas: {} }, [], 'Base')).toContain('sem dados')
    expect(resumo({ ...vazio(), exercicio: queda, peso: pesos([80, 80.2]) }, '2027-01-19', { diaJogo: null, trocas: {} }, [], 'Base')).toMatch(/Flexão -\d/)
  })
})
it('corrida guiada soma os tempos certos', () => {
  const s = segmentos(0, 'principal'); expect(s.filter(x => x.tipo === 'correr').length).toBe(8)
  expect(s.reduce((a, x) => a + x.seg, 0)).toBe(300 + 8 * 120 + 7 * 60 + 180)
  expect(segmentos(6, 'leve')[1].seg).toBe(14 * 60)
})
