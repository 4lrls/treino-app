import type { Exercicio } from '../data/exercicios'

export interface Serie { reps: number; carga: number; reserva: number }

/** Compara a última sessão com a faixa alvo e diz o que fazer agora. */
export function sugestao(x: Exercicio, ultima?: Serie[]): string {
  const un = x.unidade === 'seg' ? 's' : ' repetições'
  const [min, max] = x.faixa
  if (x.salto) return `${max} saltos com qualidade máxima, descansado. Pare se perder altura.`
  if (!ultima?.length) return `Comece com ${min} a ${max}${un}, terminando com 1 a 3 sobrando.`
  const carga = Math.max(...ultima.map(s => s.carga))
  const menor = Math.min(...ultima.map(s => s.reps))
  if (ultima.every(s => s.reps >= max)) {
    if (x.carga) return `Você bateu ${max}${un} em todas. Suba para ${carga + (carga >= 10 ? 2 : 1)} kg e volte para perto de ${min}.`
    if (x.dificil) return `Você bateu ${max}${un} em todas. Hora de trocar pela versão mais difícil.`
    return `Você bateu ${max}${un} em todas. Desça em 4 segundos para dificultar.`
  }
  if (menor < min) return x.carga && carga > 0
    ? `Ficou abaixo de ${min}${un}. Tire 1 a 2 kg ou descanse mais.`
    : `Ficou abaixo de ${min}${un}. ${x.facil ? 'Use a versão mais fácil nas últimas séries.' : 'Descanse mais entre as séries.'}`
  return `Mantenha${x.carga && carga ? ` ${carga} kg` : ''} e tente ${x.unidade === 'seg' ? '5 s' : '1 repetição'} a mais por série.`
}
