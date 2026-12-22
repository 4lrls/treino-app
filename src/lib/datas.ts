/** Datas são sempre texto AAAA-MM-DD no fuso do aparelho. */
export const hoje = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const utc = (s: string) => Date.parse(s + 'T12:00:00Z')
export const somarDias = (s: string, n: number) => new Date(utc(s) + n * 864e5).toISOString().slice(0, 10)
export const diasEntre = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 864e5)
/** 0 = domingo */
export const diaSemana = (s: string) => new Date(utc(s)).getUTCDay()
export const segundaDaSemana = (s: string) => somarDias(s, -((diaSemana(s) + 6) % 7))
export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
export const porExtenso = (s: string) =>
  new Date(utc(s)).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
