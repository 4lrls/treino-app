import { useState } from 'react'
import { banco } from '../lib/banco'
import { DIAS, hoje } from '../lib/datas'
import { chave, mudarPerfil, numero, sincronizarAgora, usePerfil, useSync } from '../lib/uso'

export function Ajustes() {
  const perfil = usePerfil(), sync = useSync(), [t, setT] = useState(''), [tem, setTem] = useState(!!chave.ler())
  const texto = { 'sem-chave': 'Os dados estão só neste aparelho.', ok: 'Tudo salvo no seu GitHub privado.', enviando: 'Sincronizando…', offline: 'Sem conexão. Seus registros estão guardados aqui e vão subir depois.', erro: '' }[sync.tipo]
  const exportar = async () => {
    const u = URL.createObjectURL(new Blob([JSON.stringify(await banco.registros.toArray(), null, 1)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: u, download: `treino-${hoje()}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000)
  }
  return (
    <>
      <header className="topo"><h1>Ajustes</h1></header>
      <h2>Sincronização</h2>
      <p role="status" className={sync.tipo === 'erro' ? 'aviso' : ''}>{sync.tipo === 'erro' ? sync.texto : texto}</p>
      {tem ? <div className="acoes"><button onClick={sincronizarAgora}>Sincronizar agora</button><button className="texto" onClick={() => { chave.gravar(''); setTem(false); sincronizarAgora() }}>Remover a chave deste aparelho</button></div> : (
        <form className="painel" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; chave.gravar(t.trim()); setT(''); setTem(true); sincronizarAgora() }}>
          <ol className="passos">
            <li>Abra <a target="_blank" rel="noreferrer" href="https://github.com/settings/personal-access-tokens/new">a página de chaves do GitHub</a>.</li>
            <li>Dê o nome “treino” e escolha a validade.</li>
            <li>Em Repository access, marque Only select repositories e escolha só <b>treino-dados</b>.</li>
            <li>Em Permissions, adicione Contents como Read and write.</li>
            <li>Gere, copie e cole aqui. Não mande a chave para ninguém.</li>
          </ol>
          <label>Chave<input type="password" autoComplete="off" value={t} onChange={e => setT(e.target.value)} placeholder="github_pat_…" /></label>
          <button disabled={!t.trim()}>Conectar</button>
        </form>
      )}
      <h2>Seus dados</h2>
      <div className="campos">{([['alturaCm', 'Altura (cm)', 100, 230], ['idade', 'Idade', 18, 100], ['pesoInicialKg', 'Peso inicial (kg)', 30, 250], ['pesoMetaKg', 'Meta (kg)', 30, 250]] as const).map(([k, r, a, b]) =>
        <label key={k}>{r}<input key={perfil[k]} inputMode="decimal" defaultValue={perfil[k]?.toLocaleString('pt-BR') ?? ''} onBlur={e => { const v = numero(e.target.value); if (v >= a && v <= b) { if (v !== perfil[k]) mudarPerfil({ [k]: v }) } else e.target.value = perfil[k]?.toLocaleString('pt-BR') ?? '' }} /></label>)}</div>
      <h2>Futebol</h2>
      <label className="filtro">Dia do jogo<select value={perfil.diaJogo ?? ''} onChange={e => mudarPerfil({ diaJogo: e.target.value === '' ? null : +e.target.value })}><option value="">Sem dia fixo</option>{DIAS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label>
      <p className="nota">Vale a partir de 1º de fevereiro. A semana se reorganiza para deixar as pernas a 48 h do jogo.</p>
      <h2>Cópia dos dados</h2>
      <button onClick={exportar}>Baixar arquivo</button>
      <p className="nota">O app orienta, mas não substitui médico, nutricionista ou educador físico. Pare se sentir dor aguda, tontura ou formigamento.</p>
    </>
  )
}
