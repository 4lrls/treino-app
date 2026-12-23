import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ligarSync, useRota, useSync } from './lib/uso'
import { Ajustes } from './telas/Ajustes'
import { Coach } from './telas/Coach'
import { Correr } from './telas/Correr'
import { Dieta } from './telas/Dieta'
import { Evolucao } from './telas/Evolucao'
import { Ciencia, Mais } from './telas/Mais'
import { Detalhe, Exercicios } from './telas/Exercicios'
import { Fazer } from './telas/Fazer'
import { Hoje } from './telas/Hoje'
import { DiaTela, Programa } from './telas/Programa'
import './estilo.css'

const ABAS = [['', 'Hoje'], ['programa', 'Programa'], ['dieta', 'Dieta'], ['evolucao', 'Evolução'], ['mais', 'Mais']]
const PAI: Record<string, string> = { exercicio: 'mais', exercicios: 'mais', coach: 'mais', ciencia: 'mais', ajustes: 'mais', treino: 'programa', fazer: '', correr: '' }

function App() {
  const [tela, arg = ''] = useRota(), sync = useSync(), dataOk = /^\d{4}-\d\d-\d\d$/.test(arg) && !isNaN(Date.parse(arg))
  const aba = PAI[tela] ?? tela
  return (
    <>
      <nav aria-label="Principal">{ABAS.map(([r, n]) => <a key={r} href={`#/${r}`} aria-current={aba === r ? 'page' : undefined}>{n}{r === 'mais' && sync.tipo === 'erro' && <i title="Erro na sincronização" />}</a>)}</nav>
      <main>
        {tela === 'programa' ? <Programa /> : tela === 'exercicios' ? <Exercicios /> : tela === 'exercicio' ? <Detalhe id={arg} /> : tela === 'ajustes' ? <Ajustes /> : tela === 'dieta' ? <Dieta /> : tela === 'evolucao' ? <Evolucao /> : tela === 'coach' ? <Coach /> : tela === 'ciencia' ? <Ciencia /> : tela === 'mais' ? <Mais />
          : tela === 'correr' && dataOk ? <Correr key={arg} data={arg} />
          : tela === 'fazer' && dataOk ? <Fazer key={arg} data={arg} /> : tela === 'treino' && dataOk ? <DiaTela data={arg} /> : <Hoje />}
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
ligarSync()
navigator.storage?.persist?.()
