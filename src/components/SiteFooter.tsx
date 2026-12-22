import { profile } from '../config/countdown'
import './SiteFooter.css'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page site-footer__inner label">
        <span>ЗОНА / COUNTDOWN <span className="site-footer__muted">· личный проект, не связан с Riot Games</span></span>
        <span className="site-footer__case">
          <span className="signal-dot accent" aria-hidden="true" />
          Дело № {profile.caseNumber} · особый учёт
        </span>
      </div>
    </footer>
  )
}
