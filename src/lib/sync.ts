import { banco, type Local, type Registro } from './banco'

export const REPO = '4lrls/treino-dados'
const PASTA = 'dados'

export const arquivoDe = (r: Pick<Registro, 'tipo' | 'data'>) => (r.tipo === 'perfil' ? 'perfil.json' : `${r.data.slice(0, 7)}.json`)

/** Junta duas listas pelo id. Em conflito vale a mudança mais recente; nada mais se perde. */
export function juntar(a: Registro[], b: Registro[]): Registro[] {
  const m = new Map<string, Registro>()
  for (const r of [...a, ...b]) {
    const x = m.get(r.id)
    if (!x || r.atualizado > x.atualizado) m.set(r.id, r)
  }
  return [...m.values()].sort((x, y) => x.id.localeCompare(y.id))
}
const limpar = ({ sujo: _, ...r }: Local): Registro => r as Registro
const paraTexto = (rs: Registro[]) => JSON.stringify({ versao: 1, registros: rs }, null, 1) + '\n'
const base64 = (s: string) => { let b = ''; for (const x of new TextEncoder().encode(s)) b += String.fromCharCode(x); return btoa(b) }

export class ErroSync extends Error {}

async function api(token: string, caminho: string, init: RequestInit = {}, raw = false) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${caminho}`, {
    ...init, cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
  })
  if (r.status === 401) throw new ErroSync('A chave não é válida ou venceu. Crie outra no GitHub.')
  if (r.status === 403) throw new ErroSync('O GitHub recusou: confira se a chave tem Contents: Read and write.')
  return r
}

async function lerRemoto(token: string, nome: string): Promise<Registro[]> {
  const r = await api(token, `${PASTA}/${nome}`, {}, true)
  if (r.status === 404) return []
  if (!r.ok) throw new ErroSync(`Falha ao ler ${nome} (${r.status}).`)
  const j = await r.json()
  if (j?.versao !== 1 || !Array.isArray(j.registros)) throw new ErroSync(`O arquivo ${nome} está em um formato inesperado. Nada foi alterado.`)
  return j.registros
}

async function listar(token: string) {
  const r = await api(token, PASTA)
  // o GitHub responde 404 tanto para pasta vazia quanto para chave sem acesso
  if (r.status === 404) throw new ErroSync('Não encontrei os dados. Confira se a chave dá acesso ao repositório treino-dados.')
  if (!r.ok) throw new ErroSync(`O GitHub respondeu ${r.status}. Tente mais tarde.`)
  return new Map(((await r.json()) as { name: string; sha: string }[]).filter(f => f.name.endsWith('.json')).map(f => [f.name, f.sha]))
}

export async function sincronizar(token: string): Promise<void> {
  for (let tentativa = 0; tentativa < 4; tentativa++) if (await rodada(token)) return
  throw new ErroSync('Outro aparelho está salvando ao mesmo tempo. Tente de novo em instantes.')
}

async function rodada(token: string): Promise<boolean> {
  const remotos = await listar(token)
  const sujos = await banco.registros.where('sujo').equals(1).toArray()
  const comSujos = new Set(sujos.map(arquivoDe))
  let completo = true
  for (const nome of new Set([...remotos.keys(), ...comSujos])) {
    const sha = remotos.get(nome)
    const conhecido = (await banco.arquivos.get(nome))?.sha
    if (sha === conhecido && !comSujos.has(nome)) continue
    const deLa = sha ? await lerRemoto(token, nome) : []
    const locais = (await banco.registros.toArray()).filter(r => arquivoDe(r) === nome)
    const junto = juntar(deLa, locais.map(limpar))
    let novoSha = sha
    if (paraTexto(junto) !== paraTexto(juntar(deLa, []))) {
      const r = await api(token, `${PASTA}/${nome}`, { method: 'PUT', body: JSON.stringify({ message: `Atualiza ${nome}`, content: base64(paraTexto(junto)), sha }) })
      if (r.status === 409 || r.status === 422) { completo = false; continue }
      if (!r.ok) throw new ErroSync(`Falha ao salvar ${nome} (${r.status}).`)
      novoSha = (await r.json()).content.sha
    }
    await banco.transaction('rw', banco.registros, banco.arquivos, async () => {
      for (const r of junto) {
        const agora = await banco.registros.get(r.id)
        // se você editou durante o envio, a edição nova continua pendente
        if (!agora || agora.atualizado <= r.atualizado) await banco.registros.put({ ...r, sujo: 0 } as Local)
      }
      await banco.arquivos.put({ nome, sha: novoSha! })
    })
  }
  return completo
}
