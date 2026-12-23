import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { banco, salvar, type Dados, type Registro } from './banco'
import { ErroSync, sincronizar } from './sync'
import { diasEntre, hoje } from './datas'
import type { Historico } from './coach'
import { metas } from './nutricao'

export function useRota() {
  const ler = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
  const [r, setR] = useState(ler)
  useEffect(() => { const f = () => { setR(ler()); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}
export function useHoje() {
  const [d, setD] = useState(hoje())
  useEffect(() => { const f = () => setD(hoje()); const i = setInterval(f, 60000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [])
  return d
}
const PADRAO: Dados['perfil'] = { diaJogo: null, trocas: {} }
export const usePerfil = () => ({ ...PADRAO, ...((useLiveQuery(() => banco.registros.get('perfil')) as Registro<'perfil'> | undefined)?.dados) })
export async function mudarPerfil(p: Partial<Dados['perfil']>) {
  const a = (await banco.registros.get('perfil')) as Registro<'perfil'> | undefined
  await salvar('perfil', 'perfil', a?.data ?? hoje(), { ...PADRAO, ...a?.dados, ...p })
}
export function useRegistros<T extends keyof Dados>(tipo: T): Registro<T>[] | undefined {
  return useLiveQuery(async () => ((await banco.registros.where('tipo').equals(tipo).sortBy('data')) as unknown as Registro<T>[]).filter(r => !r.apagado), [tipo])
}

export function useHistorico(): Historico | undefined {
  const [peso, medidas, exercicio, corrida, dor, bemestar, refeicao] = [useRegistros('peso'), useRegistros('medidas'), useRegistros('exercicio'), useRegistros('corrida'), useRegistros('dor'), useRegistros('bemestar'), useRegistros('refeicao')]
  return peso && medidas && exercicio && corrida && dor && bemestar && refeicao ? { peso, medidas, exercicio, corrida, dor, bemestar, refeicao } : undefined
}
/** Metas do dia a partir da média das pesagens dos últimos 7 dias; sem elas, a última ou a inicial. */
export function useMetas(h: string) {
  const perfil = usePerfil(), pesos = (useRegistros('peso') ?? []).filter(p => p.data <= h), sem = pesos.filter(p => diasEntre(p.data, h) < 7)
  const kg = sem.length ? sem.reduce((s, p) => s + p.dados.kg, 0) / sem.length : pesos.at(-1)?.dados.kg ?? perfil.pesoInicialKg
  return kg && perfil.alturaCm && perfil.idade ? { ...metas(kg, perfil.alturaCm, perfil.idade, perfil.ajusteKcal), kg } : undefined
}
/** Mantém a tela acesa enquanto o componente estiver aberto. */
export function useTelaAcesa() {
  useEffect(() => {
    let t: WakeLockSentinel | undefined, vivo = true
    const pedir = () => { if (document.visibilityState === 'visible') navigator.wakeLock?.request('screen').then(x => { if (vivo) t = x; else x.release() }).catch(() => {}) }
    pedir(); document.addEventListener('visibilitychange', pedir)
    return () => { vivo = false; t?.release(); document.removeEventListener('visibilitychange', pedir) }
  }, [])
}
export const numero = (s: string) => Number(s.trim().replace(',', '.'))
let ultimoId = 0
/** id único por toque, para água e refeições de aparelhos diferentes se somarem */
export const novoId = (tipo: string, data: string) => `${tipo}:${data}:${(ultimoId = Math.max(Date.now(), ultimoId + 1)).toString(36)}${Math.random().toString(36).slice(2, 5)}`

const CHAVE = 'treino-chave'
export const chave = { ler: () => localStorage.getItem(CHAVE) ?? '', gravar: (s: string) => (s ? localStorage.setItem(CHAVE, s) : localStorage.removeItem(CHAVE)) }
export type Estado = { tipo: 'sem-chave' | 'ok' | 'enviando' | 'offline' } | { tipo: 'erro'; texto: string }
let estado: Estado = { tipo: chave.ler() ? 'ok' : 'sem-chave' }, rodando: Promise<void> | null = null, repetir = false
const ouvintes = new Set<(e: Estado) => void>()
const mudar = (e: Estado) => { estado = e; ouvintes.forEach(f => f(e)) }
export function useSync() { const [e, s] = useState(estado); useEffect(() => { ouvintes.add(s); s(estado); return () => { ouvintes.delete(s) } }, []); return e }

export function sincronizarAgora(): Promise<void> {
  if (rodando) { repetir = true; return rodando }
  rodando = (async () => {
    do {
      repetir = false
      const t = chave.ler()
      if (!t) return mudar({ tipo: 'sem-chave' })
      if (!navigator.onLine) return mudar({ tipo: 'offline' })
      mudar({ tipo: 'enviando' })
      try { await sincronizar(t); mudar({ tipo: 'ok' }) }
      catch (e) { mudar(e instanceof ErroSync ? { tipo: 'erro', texto: e.message } : { tipo: 'offline' }); return }
    } while (repetir)
  })().finally(() => { rodando = null })
  return rodando
}
export function ligarSync() {
  let t = 0
  addEventListener('dados-alterados', () => { clearTimeout(t); t = window.setTimeout(sincronizarAgora, 3000) })
  addEventListener('online', sincronizarAgora)
  document.addEventListener('visibilitychange', sincronizarAgora)
  sincronizarAgora()
}
