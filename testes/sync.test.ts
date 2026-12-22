import 'fake-indexeddb/auto'
import { beforeEach, expect, it, vi } from 'vitest'
import { banco, salvar, type Registro } from '../src/lib/banco'
import { juntar, sincronizar } from '../src/lib/sync'

vi.stubGlobal('window', new EventTarget())
/** GitHub de mentira: guarda arquivos com sha e recusa sha antigo, como o real. */
const nuvem = new Map<string, { sha: string; texto: string }>()
let n = 0, antesDoPut: (() => void | Promise<void>) | null = null, puts = 0
const por = (nome: string, registros: unknown[]) => nuvem.set(nome, { sha: `s${++n}`, texto: JSON.stringify({ versao: 1, registros }) })
vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
  if ((init.headers as Record<string, string>).Authorization !== 'Bearer ok') return new Response('', { status: 401 })
  const nome = url.split('/contents/dados')[1].slice(1)
  if (!nome) return Response.json([...nuvem].map(([name, f]) => ({ name, sha: f.sha })))
  if (init.method === 'PUT') {
    const f = antesDoPut; antesDoPut = null; await f?.()
    const b = JSON.parse(init.body as string)
    if (nuvem.get(nome)?.sha !== b.sha) return new Response('', { status: 409 })
    puts++
    nuvem.set(nome, { sha: `s${++n}`, texto: new TextDecoder().decode(Uint8Array.from(atob(b.content), c => c.charCodeAt(0))) })
    return Response.json({ content: { sha: nuvem.get(nome)!.sha } })
  }
  const f = nuvem.get(nome); return f ? new Response(f.texto) : new Response('', { status: 404 })
})
const reg = (id: string, atualizado: number, nota = 'x'): Registro => ({ id, tipo: 'dor', data: '2026-12-28', atualizado, dados: { exercicio: 'flexao', nota } })
const naNuvem = (nome: string) => JSON.parse(nuvem.get(nome)!.texto).registros as Registro[]
beforeEach(async () => { nuvem.clear(); puts = 0; por('perfil.json', []); await banco.registros.clear(); await banco.arquivos.clear() })

it('junta sem perder nada e o mais recente vence', () => {
  const j = juntar([reg('a', 1), reg('b', 9, 'novo')], [reg('b', 5, 'velho'), reg('c', 2)])
  expect(j.map(r => r.id)).toEqual(['a', 'b', 'c'])
  expect((j[1] as Registro<'dor'>).dados.nota).toBe('novo')
})
it('envia com acento, recebe e não reenvia sem mudança', async () => {
  await salvar('dor', 'dor1', '2026-12-28', { exercicio: 'flexao', nota: 'punho — incômodo' })
  por('2027-01.json', [{ ...reg('longe', 5), data: '2027-01-02' }])
  await sincronizar('ok')
  expect((naNuvem('2026-12.json')[0] as Registro<'dor'>).dados.nota).toBe('punho — incômodo')
  expect(naNuvem('2026-12.json')[0]).not.toHaveProperty('sujo')
  expect(await banco.registros.get('longe')).toBeTruthy()
  await sincronizar('ok'); expect(puts).toBe(1)
})
it('outro aparelho salva no meio do envio: tenta de novo e guarda os dois', async () => {
  por('2026-12.json', [])
  await salvar('dor', 'meu', '2026-12-28', { exercicio: 'flexao', nota: 'a' })
  antesDoPut = () => { por('2026-12.json', [reg('outro', 5)]) }
  await sincronizar('ok')
  expect(naNuvem('2026-12.json').map(r => r.id)).toEqual(['meu', 'outro'])
})
it('edição feita durante o envio continua pendente', async () => {
  await salvar('dor', 'd', '2026-12-28', { exercicio: 'flexao', nota: '1' })
  antesDoPut = () => salvar('dor', 'd', '2026-12-28', { exercicio: 'flexao', nota: '2' })
  await sincronizar('ok')
  expect(await banco.registros.get('d')).toMatchObject({ sujo: 1, dados: { nota: '2' } })
  await sincronizar('ok')
  expect((naNuvem('2026-12.json')[0] as Registro<'dor'>).dados.nota).toBe('2')
})
it('chave errada e arquivo estranho não alteram nada', async () => {
  await salvar('dor', 'd', '2026-12-28', { exercicio: 'flexao', nota: '1' })
  await expect(sincronizar('errada')).rejects.toThrow('chave')
  nuvem.set('2026-12.json', { sha: 'z', texto: '{"foo":1}' })
  await expect(sincronizar('ok')).rejects.toThrow('inesperado')
  expect(puts).toBe(0); expect(await banco.registros.get('d')).toMatchObject({ sujo: 1 })
})
