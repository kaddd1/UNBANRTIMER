import { CaseFiles } from './components/CaseFiles'
import { CountdownSection } from './components/CountdownSection'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { TermStats } from './components/TermStats'
import { WorldClocks } from './components/WorldClocks'
import { countdownConfig } from './config/countdown'
import { parseTerm } from './lib/term'

const term = parseTerm(countdownConfig.startsAt, countdownConfig.endsAt)

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Перейти к содержанию</a>
      <SiteHeader />
      <main id="main" className="page">
        <CountdownSection term={term} />
        <TermStats term={term} />
        <CaseFiles term={term} />
        <WorldClocks releaseAt={term.end} />
      </main>
      <SiteFooter />
    </>
  )
}
