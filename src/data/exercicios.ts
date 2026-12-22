import type { Musculo } from './musculos'

export interface Exercicio {
  id: string
  nome: string
  principais: Musculo[]
  secundarios: Musculo[]
  equipamento: string
  /** faixa de repetições (ou segundos) de cada série */
  faixa: [number, number]
  unidade: 'reps' | 'seg'
  porLado?: boolean
  /** aceita carga externa em kg */
  carga: boolean
  descanso: number
  passos: string[]
  erros: string[]
  facil?: string
  dificil?: string
  /** salto: não se treina perto da falha */
  salto?: boolean
}

const e = (x: Exercicio) => x

export const EXERCICIOS: Exercicio[] = [
  // Empurrar
  e({ id: 'flexao-inclinada', nome: 'Flexão com mãos elevadas', principais: ['peito'], secundarios: ['triceps', 'ombroFrente'], equipamento: 'Cadeira ou bancada firme', faixa: [8, 20], unidade: 'reps', carga: false, descanso: 90, dificil: 'flexao',
    passos: ['Encoste a cadeira na parede e apoie as mãos na largura dos ombros.', 'Alinhe cabeça, quadril e calcanhares.', 'Desça até o peito quase tocar o apoio e empurre.'], erros: ['Apoio que escorrega.', 'Quadril caindo.'] }),
  e({ id: 'flexao', nome: 'Flexão', principais: ['peito'], secundarios: ['triceps', 'ombroFrente'], equipamento: 'Tatame', faixa: [8, 20], unidade: 'reps', carga: false, descanso: 90, facil: 'flexao-inclinada', dificil: 'flexao-mochila',
    passos: ['Mãos no chão, um pouco mais abertas que os ombros.', 'Contraia abdômen e glúteo: o corpo é uma linha reta.', 'Desça em 2 a 3 segundos, com cotovelos a uns 45° do tronco.', 'Empurre o chão até esticar os braços.'], erros: ['Quadril caindo ou empinado.', 'Cotovelos abertos em T.', 'Descer só até a metade.'] }),
  e({ id: 'flexao-mochila', nome: 'Flexão com mochila', principais: ['peito'], secundarios: ['triceps', 'ombroFrente'], equipamento: 'Mochila com livros', faixa: [6, 15], unidade: 'reps', carga: true, descanso: 120, facil: 'flexao', dificil: 'flexao-arqueiro',
    passos: ['Mochila justa no alto das costas, sem balançar.', 'Mesma execução da flexão normal.', 'Suba a carga de 1 em 1 kg.'], erros: ['Mochila solta escorregando para o pescoço.', 'Perder o alinhamento do quadril.'] }),
  e({ id: 'flexao-arqueiro', nome: 'Flexão arqueiro', principais: ['peito'], secundarios: ['triceps', 'ombroFrente', 'obliquos'], equipamento: 'Tatame', faixa: [5, 12], unidade: 'reps', porLado: true, carga: false, descanso: 120, facil: 'flexao-mochila',
    passos: ['Mãos bem abertas.', 'Desça levando o peso para um braço; o outro fica quase esticado.', 'Suba e termine o lado antes de trocar.'], erros: ['Girar o quadril.', 'Descer rápido demais.'] }),
  e({ id: 'flexao-declinada', nome: 'Flexão com pés elevados', principais: ['peito'], secundarios: ['ombroFrente', 'triceps'], equipamento: 'Cadeira firme', faixa: [6, 15], unidade: 'reps', carga: false, descanso: 90, facil: 'flexao', dificil: 'flexao-mochila',
    passos: ['Pés na cadeira encostada na parede, mãos no chão.', 'Corpo reto da cabeça aos pés.', 'Desça a testa em direção ao chão, com controle, e empurre.'], erros: ['Lombar afundando.', 'Cadeira solta.'] }),
  e({ id: 'flexao-fechada', nome: 'Flexão fechada', principais: ['triceps'], secundarios: ['peito', 'ombroFrente'], equipamento: 'Tatame', faixa: [6, 15], unidade: 'reps', carga: false, descanso: 90, facil: 'triceps-elastico', dificil: 'triceps-mochila',
    passos: ['Mãos na largura dos ombros ou um pouco mais fechadas.', 'Cotovelos passam rente às costelas.', 'Empurre até esticar os braços.'], erros: ['Mãos coladas, forçando o punho.', 'Cotovelos abrindo.'] }),
  e({ id: 'pike', nome: 'Flexão pike', principais: ['ombroFrente'], secundarios: ['triceps', 'ombroLado'], equipamento: 'Tatame', faixa: [5, 12], unidade: 'reps', carga: false, descanso: 120, facil: 'desenvolvimento',
    passos: ['Quadril alto, corpo em V invertido.', 'Dobre os cotovelos levando a cabeça à frente das mãos.', 'Empurre de volta para o V.'], erros: ['Virar uma flexão comum.', 'Bater a cabeça: desça com controle.'] }),
  e({ id: 'desenvolvimento', nome: 'Desenvolvimento com mochila', principais: ['ombroFrente'], secundarios: ['triceps', 'ombroLado'], equipamento: 'Mochila', faixa: [8, 20], unidade: 'reps', carga: true, descanso: 90, dificil: 'pike',
    passos: ['Segure a mochila junto ao peito.', 'Contraia o glúteo e empurre acima da cabeça.', 'Desça devagar.'], erros: ['Arquear a lombar.', 'Mochila aberta.'] }),
  e({ id: 'elevacao-lateral', nome: 'Elevação lateral', principais: ['ombroLado'], secundarios: ['trapezio'], equipamento: '2 halteres', faixa: [12, 30], unidade: 'reps', carga: true, descanso: 60,
    passos: ['Halteres ao lado do corpo, cotovelos levemente dobrados.', 'Abra os braços até a altura dos ombros.', 'Desça em 3 segundos.'], erros: ['Balançar o tronco.', 'Encolher os ombros.'] }),
  // Tríceps
  e({ id: 'triceps-elastico', nome: 'Tríceps acima da cabeça com elástico', principais: ['triceps'], secundarios: [], equipamento: 'Elástico', faixa: [10, 25], unidade: 'reps', carga: false, descanso: 60, dificil: 'triceps-mochila',
    passos: ['Prenda o elástico sob o pé de trás e segure atrás da cabeça.', 'Cotovelos apontando para cima.', 'Estique os braços e volte devagar.'], erros: ['Elástico desgastado: confira antes.', 'Cotovelos abrindo.'] }),
  e({ id: 'triceps-mochila', nome: 'Tríceps francês com mochila', principais: ['triceps'], secundarios: [], equipamento: 'Mochila', faixa: [8, 20], unidade: 'reps', carga: true, descanso: 75, facil: 'triceps-elastico',
    passos: ['Sentado, segure a mochila pela alça atrás da cabeça.', 'Estique os braços sem mexer os cotovelos.', 'Desça até sentir alongar.'], erros: ['Carga demais no começo.', 'Arquear a lombar.'] }),
  // Puxar
  e({ id: 'remada', nome: 'Remada curvada com mochila', principais: ['costas'], secundarios: ['biceps', 'ombroTras', 'trapezio'], equipamento: 'Mochila', faixa: [8, 20], unidade: 'reps', carga: true, descanso: 90, facil: 'remada-elastico', dificil: 'remada-unilateral',
    passos: ['Dobre o quadril para trás com a coluna reta e joelhos levemente flexionados.', 'Puxe a mochila até o umbigo, levando os cotovelos para trás.', 'Aperte as costas por 1 segundo.', 'Desça até esticar os braços.'], erros: ['Arredondar a coluna.', 'Dar tranco com o tronco.', 'Puxar só com o braço.'] }),
  e({ id: 'remada-unilateral', nome: 'Remada unilateral com mochila', principais: ['costas'], secundarios: ['biceps', 'ombroTras', 'trapezio'], equipamento: 'Mochila + cadeira', faixa: [8, 20], unidade: 'reps', porLado: true, carga: true, descanso: 75, facil: 'remada',
    passos: ['Uma mão apoiada na cadeira, costas retas.', 'Puxe a mochila em direção ao quadril.', 'Desça alongando as costas.'], erros: ['Girar o tronco.', 'Encolher o ombro.'] }),
  e({ id: 'remada-elastico', nome: 'Remada sentada com elástico', principais: ['costas'], secundarios: ['biceps', 'ombroTras', 'trapezio'], equipamento: 'Elástico', faixa: [12, 25], unidade: 'reps', carga: false, descanso: 75, dificil: 'remada',
    passos: ['Sentado, passe o elástico na sola dos pés, com calçado.', 'Peito alto, puxe até a cintura.', 'Volte devagar.'], erros: ['Elástico escapando do pé.', 'Curvar a coluna.'] }),
  e({ id: 'puxada-elastico', nome: 'Puxada ajoelhada com elástico', principais: ['costas'], secundarios: ['biceps'], equipamento: 'Elástico preso no alto', faixa: [10, 25], unidade: 'reps', carga: false, descanso: 75,
    passos: ['Prenda o elástico no alto de uma porta fechada, com fixador próprio, puxando do lado que não abre.', 'Teste com força crescente antes de começar.', 'Ajoelhe e puxe os cotovelos para as costelas.', 'Volte até alongar.'], erros: ['Prender só com nó na porta.', 'Puxar atrás da nuca.'] }),
  e({ id: 'pullover', nome: 'Pullover com mochila', principais: ['costas'], secundarios: ['peito', 'triceps'], equipamento: 'Mochila + tatame', faixa: [10, 20], unidade: 'reps', carga: true, descanso: 75,
    passos: ['Deitado, segure a mochila acima do peito.', 'Leve para trás da cabeça com cotovelos quase esticados.', 'Volte puxando com as costas.'], erros: ['Mochila aberta sobre o rosto.', 'Tirar a lombar do chão.'] }),
  e({ id: 'crucifixo-inverso', nome: 'Crucifixo inverso', principais: ['ombroTras'], secundarios: ['trapezio', 'costas'], equipamento: '2 halteres', faixa: [12, 25], unidade: 'reps', carga: true, descanso: 60,
    passos: ['Tronco inclinado, coluna reta.', 'Abra os braços para os lados.', 'Aperte as escápulas e desça devagar.'], erros: ['Usar impulso.', 'Curvar as costas.'] }),
  // Bíceps e antebraço
  e({ id: 'rosca-mochila', nome: 'Rosca com mochila', principais: ['biceps'], secundarios: ['antebraco'], equipamento: 'Mochila', faixa: [8, 20], unidade: 'reps', carga: true, descanso: 75, facil: 'rosca-martelo',
    passos: ['Segure a mochila pelas laterais ou pela alça.', 'Cotovelos parados junto ao corpo.', 'Suba até contrair e desça em 3 segundos.'], erros: ['Jogar o tronco para trás.', 'Não esticar o braço embaixo.'] }),
  e({ id: 'rosca-martelo', nome: 'Rosca martelo com elástico', principais: ['biceps'], secundarios: ['antebraco'], equipamento: 'Halteres + elástico', faixa: [10, 25], unidade: 'reps', carga: true, descanso: 60, dificil: 'rosca-mochila',
    passos: ['Pise no elástico e segure junto com os halteres.', 'Palmas viradas uma para a outra.', 'Suba sem mexer os cotovelos.'], erros: ['Balançar.', 'Descer rápido.'] }),
  e({ id: 'rosca-concentrada', nome: 'Rosca concentrada', principais: ['biceps'], secundarios: ['antebraco'], equipamento: 'Mochila ou halteres', faixa: [10, 25], unidade: 'reps', porLado: true, carga: true, descanso: 45,
    passos: ['Sentado, apoie o cotovelo na parte interna da coxa.', 'Suba contraindo o bíceps.', 'Desça até esticar o braço.'], erros: ['Tirar o cotovelo da coxa.'] }),
  e({ id: 'rosca-punho', nome: 'Rosca de punho', principais: ['antebraco'], secundarios: [], equipamento: 'Halteres', faixa: [15, 30], unidade: 'reps', carga: true, descanso: 45,
    passos: ['Antebraços apoiados nas coxas, palmas para cima.', 'Deixe a mão descer e feche o punho para cima.'], erros: ['Mover o antebraço todo.'] }),
  e({ id: 'extensao-punho', nome: 'Extensão de punho', principais: ['antebraco'], secundarios: [], equipamento: 'Halteres', faixa: [12, 25], unidade: 'reps', carga: true, descanso: 45,
    passos: ['Antebraços apoiados nas coxas, palmas para baixo.', 'Levante o dorso da mão e desça devagar.'], erros: ['Usar impulso.'] }),
  // Pernas
  e({ id: 'agachamento', nome: 'Agachamento com mochila', principais: ['quadriceps'], secundarios: ['gluteo', 'adutor', 'lombar'], equipamento: 'Mochila', faixa: [10, 25], unidade: 'reps', carga: true, descanso: 90, dificil: 'bulgaro',
    passos: ['Pés na largura dos ombros, pontas levemente abertas.', 'Desça como se fosse sentar, com o peito alto.', 'Joelhos seguem a direção dos pés.', 'Empurre o chão com o pé inteiro.'], erros: ['Joelhos caindo para dentro.', 'Tirar o calcanhar do chão.', 'Arredondar a lombar.'] }),
  e({ id: 'bulgaro', nome: 'Agachamento búlgaro', principais: ['quadriceps', 'gluteo'], secundarios: ['adutor'], equipamento: 'Cadeira + mochila', faixa: [8, 15], unidade: 'reps', porLado: true, carga: true, descanso: 90, facil: 'agachamento',
    passos: ['Peito do pé de trás apoiado na cadeira firme.', 'Desça na vertical até a coxa ficar paralela ao chão.', 'Suba empurrando com a perna da frente.'], erros: ['Pé da frente perto demais.', 'Perder o equilíbrio: use a parede.'] }),
  e({ id: 'cadeira-parede', nome: 'Cadeira na parede', principais: ['quadriceps'], secundarios: ['gluteo'], equipamento: 'Parede', faixa: [30, 75], unidade: 'seg', carga: true, descanso: 60, dificil: 'agachamento',
    passos: ['Costas na parede, joelhos a 90°.', 'Respire normalmente e segure.'], erros: ['Apoiar as mãos nas coxas.', 'Prender a respiração.'] }),
  e({ id: 'stiff', nome: 'Stiff com mochila', principais: ['posterior'], secundarios: ['gluteo', 'lombar'], equipamento: 'Mochila', faixa: [10, 20], unidade: 'reps', carga: true, descanso: 90,
    passos: ['Mochila à frente das coxas, joelhos levemente dobrados.', 'Leve o quadril para trás com a coluna reta.', 'Desça até alongar o posterior e suba contraindo o glúteo.'], erros: ['Curvar a coluna para alcançar o chão.', 'Transformar em agachamento.'] }),
  e({ id: 'ponte-unilateral', nome: 'Ponte de glúteo em uma perna', principais: ['gluteo'], secundarios: ['posterior'], equipamento: 'Tatame', faixa: [10, 20], unidade: 'reps', porLado: true, carga: false, descanso: 60,
    passos: ['Deitado, um pé no chão e a outra perna no ar.', 'Suba o quadril até alinhar ombro, quadril e joelho.', 'Segure 1 segundo em cima.'], erros: ['Arquear a lombar.', 'Deixar o quadril girar.'] }),
  e({ id: 'flexora-deslizante', nome: 'Flexora deslizante com toalha', principais: ['posterior'], secundarios: ['gluteo'], equipamento: 'Toalha em piso liso', faixa: [6, 15], unidade: 'reps', carga: false, descanso: 90,
    passos: ['Deitado, calcanhares na toalha e quadril no alto.', 'Escorregue os pés para longe, devagar.', 'Puxe de volta; no começo, só desça e volte com o quadril no chão.'], erros: ['Quadril caindo.', 'Fazer com pressa e ter cãibra.'] }),
  e({ id: 'panturrilha', nome: 'Panturrilha em uma perna', principais: ['panturrilha'], secundarios: [], equipamento: 'Degrau + parede', faixa: [10, 25], unidade: 'reps', porLado: true, carga: true, descanso: 60,
    passos: ['Ponta do pé no degrau, mão na parede.', 'Desça o calcanhar até alongar.', 'Suba o máximo e segure 1 segundo.'], erros: ['Quicar.', 'Usar meia amplitude.'] }),
  e({ id: 'panturrilha-sentada', nome: 'Panturrilha sentada com mochila', principais: ['panturrilha'], secundarios: [], equipamento: 'Cadeira + mochila', faixa: [15, 30], unidade: 'reps', carga: true, descanso: 45,
    passos: ['Sentado, mochila sobre os joelhos.', 'Suba os calcanhares e desça devagar.'], erros: ['Fazer rápido demais.'] }),
  e({ id: 'adutor', nome: 'Elevação interna da coxa', principais: ['adutor'], secundarios: [], equipamento: 'Tatame', faixa: [12, 25], unidade: 'reps', porLado: true, carga: false, descanso: 45,
    passos: ['Deitado de lado, perna de cima dobrada à frente.', 'Eleve a perna de baixo esticada.', 'Desça sem encostar no chão.'], erros: ['Rolar o tronco para trás.'] }),
  // Abdômen
  e({ id: 'abdominal-mochila', nome: 'Abdominal com carga', principais: ['abdomen'], secundarios: ['obliquos'], equipamento: 'Tatame + mochila leve', faixa: [10, 25], unidade: 'reps', carga: true, descanso: 60,
    passos: ['Joelhos dobrados, carga abraçada no peito.', 'Enrole a coluna tirando as escápulas do chão.', 'Desça devagar.'], erros: ['Puxar o pescoço.', 'Usar impulso.'] }),
  e({ id: 'elevacao-pernas', nome: 'Elevação de pernas deitado', principais: ['abdomen'], secundarios: ['obliquos'], equipamento: 'Tatame', faixa: [8, 20], unidade: 'reps', carga: false, descanso: 60,
    passos: ['Lombar colada no chão.', 'Suba as pernas e tire o quadril do chão no fim.', 'Desça só até onde a lombar continuar apoiada.'], erros: ['Lombar descolando.', 'Balançar as pernas.'] }),
  e({ id: 'prancha', nome: 'Prancha', principais: ['abdomen'], secundarios: ['obliquos', 'gluteo'], equipamento: 'Tatame', faixa: [30, 60], unidade: 'seg', carga: false, descanso: 45,
    passos: ['Cotovelos abaixo dos ombros.', 'Contraia glúteo e abdômen, corpo reto.'], erros: ['Quadril caindo.', 'Prender a respiração.'] }),
  e({ id: 'prancha-lateral', nome: 'Prancha lateral', principais: ['obliquos'], secundarios: ['abdomen'], equipamento: 'Tatame', faixa: [20, 50], unidade: 'seg', porLado: true, carga: false, descanso: 45,
    passos: ['Cotovelo abaixo do ombro.', 'Quadril alto, corpo em linha.'], erros: ['Quadril caindo para trás.'] }),
  // Pescoço
  e({ id: 'pescoco-flexao', nome: 'Flexão de pescoço deitado', principais: ['pescoco'], secundarios: [], equipamento: 'Tatame, sem carga', faixa: [12, 25], unidade: 'reps', carga: false, descanso: 45,
    passos: ['Deitado de barriga para cima, recolha o queixo.', 'Levante a cabeça devagar e desça devagar.', 'Pare longe da falha.'], erros: ['Adicionar peso cedo.', 'Movimento brusco. Pare se houver tontura ou formigamento.'] }),
  e({ id: 'pescoco-isometria', nome: 'Isometria de pescoço', principais: ['pescoco'], secundarios: ['trapezio'], equipamento: 'Sua mão', faixa: [10, 20], unidade: 'seg', porLado: true, carga: false, descanso: 30,
    passos: ['Mão na lateral da cabeça.', 'Empurre a cabeça contra a mão, sem sair do lugar, com metade da força.'], erros: ['Força máxima.', 'Prender a respiração.'] }),
  // Saltos
  e({ id: 'pogo', nome: 'Saltinhos de tornozelo', principais: ['panturrilha'], secundarios: [], equipamento: 'Tênis', faixa: [10, 10], unidade: 'reps', carga: false, descanso: 60, salto: true,
    passos: ['Joelhos quase esticados.', 'Quique rápido, com pouco tempo no chão.'], erros: ['Dobrar muito o joelho.', 'Continuar cansado.'] }),
  e({ id: 'salto-vertical', nome: 'Salto vertical', principais: ['quadriceps', 'gluteo'], secundarios: ['panturrilha'], equipamento: 'Tênis, piso firme', faixa: [5, 5], unidade: 'reps', carga: false, descanso: 120, salto: true,
    passos: ['Desça rápido e salte o mais alto possível.', 'Aterrisse macio e pare antes do próximo.'], erros: ['Joelhos caindo para dentro.', 'Emendar sem descanso.'] }),
  e({ id: 'patinador', nome: 'Salto lateral do patinador', principais: ['gluteo'], secundarios: ['quadriceps', 'adutor'], equipamento: 'Tênis, espaço livre', faixa: [6, 6], unidade: 'reps', carga: false, descanso: 90, salto: true,
    passos: ['Salte de uma perna para a outra, de lado.', 'Segure a aterrissagem por 1 segundo.'], erros: ['Piso escorregadio.', 'Priorizar distância sem controle.'] }),
]

export const POR_ID = new Map(EXERCICIOS.map(x => [x.id, x]))
export function exercicio(id: string): Exercicio {
  const x = POR_ID.get(id)
  if (!x) throw new Error(`Exercício desconhecido: ${id}`)
  return x
}

/** Opções de troca: mais fácil, mais difícil e outros com o mesmo músculo principal. */
export function alternativas(id: string): Exercicio[] {
  const x = exercicio(id)
  const ids = new Set([x.facil, x.dificil].filter(Boolean) as string[])
  for (const y of EXERCICIOS)
    if (y.id !== id && !!y.salto === !!x.salto && y.principais[0] === x.principais[0]) ids.add(y.id)
  return [...ids].map(exercicio)
}
