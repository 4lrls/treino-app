import type { Musculo } from './musculos'

/** Aquecimento e alongamento: não entram na conta de séries. */
export interface Mobilidade { id: string; nome: string; tipo: 'aquecimento' | 'alongamento'; dose: string; musculos: Musculo[]; passos: string[]; erros: string[] }

export const MOBILIDADE: Mobilidade[] = [
  { id: 'gato-camelo', nome: 'Gato e camelo', tipo: 'aquecimento', dose: '8 vezes', musculos: ['lombar', 'trapezio', 'abdomen'], passos: ['Em quatro apoios, mãos abaixo dos ombros.', 'Arredonde as costas soltando o ar.', 'Afunde a coluna devagar, olhando à frente.'], erros: ['Fazer rápido.', 'Forçar até doer.'] },
  { id: 'circulos-quadril', nome: 'Círculos de quadril', tipo: 'aquecimento', dose: '10 para cada lado', musculos: ['gluteo', 'obliquos'], passos: ['Mãos na cintura, pés na largura dos ombros.', 'Desenhe círculos amplos com o quadril.'], erros: ['Mexer só os ombros.'] },
  { id: 'balanco-perna', nome: 'Balanço de perna', tipo: 'aquecimento', dose: '10 por perna', musculos: ['posterior', 'quadriceps', 'gluteo'], passos: ['Apoie a mão na parede.', 'Balance a perna para a frente e para trás, solta.', 'Aumente a amplitude aos poucos.'], erros: ['Dobrar as costas para subir mais a perna.', 'Chutar com força.'] },
  { id: 'agachamento-livre', nome: 'Agachamento livre lento', tipo: 'aquecimento', dose: '8 vezes', musculos: ['quadriceps', 'gluteo', 'adutor'], passos: ['Braços à frente para equilibrar.', 'Desça devagar até onde o calcanhar ficar no chão.', 'Pare 1 segundo embaixo e suba.'], erros: ['Calcanhar subindo.', 'Joelhos caindo para dentro.'] },
  { id: 'along-posterior', nome: 'Posterior da coxa', tipo: 'alongamento', dose: '2 × 45 a 60 s por perna', musculos: ['posterior'], passos: ['Calcanhar em um degrau baixo, perna esticada.', 'Leve o quadril para trás e incline o tronco com a coluna reta.', 'Pare quando sentir alongar atrás da coxa.'], erros: ['Curvar as costas para alcançar o pé.', 'Balançar.'] },
  { id: 'along-quadril', nome: 'Flexor do quadril', tipo: 'alongamento', dose: '2 × 45 a 60 s por lado', musculos: ['quadriceps'], passos: ['Um joelho no tatame, o outro pé à frente.', 'Contraia o glúteo da perna de trás.', 'Avance o quadril sem arquear a lombar.'], erros: ['Jogar a barriga para a frente.'] },
  { id: 'along-panturrilha', nome: 'Panturrilha na parede', tipo: 'alongamento', dose: '2 × 45 a 60 s por perna', musculos: ['panturrilha'], passos: ['Mãos na parede, uma perna atrás.', 'Joelho de trás reto e calcanhar no chão.', 'Leve o corpo à frente.'], erros: ['Tirar o calcanhar do chão.', 'Virar o pé de trás para fora.'] },
  { id: 'along-peito', nome: 'Peito no batente', tipo: 'alongamento', dose: '2 × 45 a 60 s por lado', musculos: ['peito', 'ombroFrente'], passos: ['Antebraço no batente da porta, cotovelo na altura do ombro.', 'Dê um passo à frente e gire o tronco para o outro lado.'], erros: ['Encolher o ombro.', 'Forçar com dor no ombro.'] },
  { id: 'along-toracica', nome: 'Rotação da coluna deitado', tipo: 'alongamento', dose: '8 vezes por lado, 5 s aberto', musculos: ['peito', 'obliquos', 'trapezio'], passos: ['Deitado de lado, joelhos dobrados e juntos.', 'Abra o braço de cima para trás, seguindo com o olhar.', 'Solte o ar e volte.'], erros: ['Deixar os joelhos se separarem.'] },
]
export const MOB_POR_ID = new Map(MOBILIDADE.map(m => [m.id, m]))
