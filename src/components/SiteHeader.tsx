import { profile } from '../config/countdown'
import { sections } from '../config/sections'
import { useActiveSection } from '../hooks/useActiveSection'
import './SiteHeader.css'

const sectionIds = sections.map((section) => section.id)

export function SiteHeader() {
  const active = useActiveSection(sectionIds)

  return (
    <header className="site-header">
      <div className="page site-header__inner">
        <a className="wordmark" href="#countdown" aria-label="ЗОНА / COUNTDOWN — к началу">
          <span className="wordmark__mark" aria-hidden="true"><i /><i /></span>
          <span>ЗОНА</span>
          <span className="wordmark__slash" aria-hidden="true">/</span>
          <span className="wordmark__light">COUNTDOWN</span>
        </a>
        <nav className="site-nav" aria-label="Разделы">
          <ul>
            {sections.map((section, index) => (
              <li key={section.id}>
                <a href={`#${section.id}`} aria-current={active === section.id ? 'location' : undefined}>
                  <span className="site-nav__index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <span className="site-header__case label">Дело <span className="accent">№ {profile.caseNumber}</span></span>
      </div>
    </header>
  )
}
