export const MUSCULOS = {
  peito: 'Peito', ombroFrente: 'Ombro (frente)', ombroLado: 'Ombro (lado)', ombroTras: 'Ombro (trás)',
  triceps: 'Tríceps', biceps: 'Bíceps', antebraco: 'Antebraço', costas: 'Costas', trapezio: 'Trapézio',
  lombar: 'Lombar', abdomen: 'Abdômen', obliquos: 'Oblíquos', gluteo: 'Glúteo', quadriceps: 'Quadríceps',
  posterior: 'Posterior da coxa', adutor: 'Parte interna da coxa', panturrilha: 'Panturrilha', pescoco: 'Pescoço',
} as const
export type Musculo = keyof typeof MUSCULOS
