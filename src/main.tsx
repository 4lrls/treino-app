import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ligarSync, useRota, useSync } from './lib/uso'
import { Ajustes } from './telas/Ajustes'
import { Detalhe, Exercicios } from './telas/Exercicios'
import { Fazer } from './telas/Fazer'
import { Hoje } from './telas/Hoje'
import { DiaTela, Programa } from './telas/Programa'
import './estilo.css'

const ABAS = [['', 'Hoje'], ['programa', 'Programa'], ['exercicios', 'Exercícios'], ['ajustes', 'Ajustes']]
const PAI: Record<string, string> = { exercicio: 'exercicios', treino: 'programa', fazer: '' }

function App() {
  const [tela, arg = ''] = useRota(), sync = useSync(), dataOk = /^\d{4}-\d\d-\d\d$/.test(arg) && !isNaN(Date.parse(arg))
  const aba = PAI[tela] ?? tela
  return (
    <>
      <nav aria-label="Principal">{ABAS.map(([r, n]) => <a key={r} href={`#/${r}`} aria-current={aba === r ? 'page' : undefined}>{n}{r === 'ajustes' && sync.tipo === 'erro' && <i title="Erro na sincronização" />}</a>)}</nav>
      <main>
        {tela === 'programa' ? <Programa /> : tela === 'exercicios' ? <Exercicios /> : tela === 'exercicio' ? <Detalhe id={arg} /> : tela === 'ajustes' ? <Ajustes />
          : tela === 'fazer' && dataOk ? <Fazer key={arg} data={arg} /> : tela === 'treino' && dataOk ? <DiaTela data={arg} /> : <Hoje />}
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
ligarSync()
navigator.storage?.persist?.()
