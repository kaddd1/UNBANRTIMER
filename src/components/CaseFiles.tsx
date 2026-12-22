import { useId, useState } from 'react'
import { caseFiles } from '../config/caseFiles'
import type { CaseFile } from '../config/caseFiles'
import { profile } from '../config/countdown'
import { pluralizeRussian } from '../lib/pluralizeRussian'
import { formatDays, getTermLengthInDays } from '../lib/term'
import type { Term } from '../lib/term'
import { PrisonerProfile } from './PrisonerProfile'
import { SectionHeading } from './SectionHeading'
import './CaseFiles.css'

interface CaseFileEntryProps {
  entry: CaseFile
  expanded: boolean
  onToggle: () => void
}

function CaseFileEntry({ entry, expanded, onToggle }: CaseFileEntryProps) {
  const id = useId()
  const triggerId = `${id}-trigger`
  const detailId = `${id}-detail`

  return (
    <li className="case-entry" data-open={expanded} data-confirmed={entry.confirmed}>
      <h3 className="case-entry__heading">
        <button
          id={triggerId}
          type="button"
          className="case-entry__trigger"
          aria-expanded={expanded}
          aria-controls={detailId}
          onClick={onToggle}
        >
          <span className="case-entry__number label"><span className="sr-only">Эпизод </span>{entry.id}</span>
          <span className="case-entry__charge">{entry.charge}</span>
          <span className="case-entry__status label">{entry.status}</span>
          <span className="case-entry__toggle" aria-hidden="true" />
        </button>
      </h3>
      <div
        id={detailId}
        className="case-entry__detail"
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <div className="case-entry__clip">
          <div className="case-entry__body">
            <span className="label">Из материалов проверки</span>
            <p>{entry.description}</p>
          </div>
        </div>
      </div>
    </li>
  )
}

export function CaseFiles({ term }: { term: Term }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const confirmed = caseFiles.filter((entry) => entry.confirmed).length
  const episodes = `${caseFiles.length} ${pluralizeRussian(caseFiles.length, ['эпизод', 'эпизода', 'эпизодов'])}`

  return (
    <section id="case" className="section" aria-labelledby="case-title">
      <SectionHeading
        id="case-title"
        index="03"
        eyebrow={`Дело № ${profile.caseNumber} / реестр нарушений`}
        title="Материалы"
        accent="дела"
        aside={<span className="label">{episodes} · подтверждён {confirmed}</span>}
      />

      <div className="case-files">
        <aside className="case-files__aside reveal">
          <PrisonerProfile />
          <div className="verdict">
            <p className="label verdict__label">Приговор вынесен</p>
            <p className="verdict__term">
              {formatDays(getTermLengthInDays(term))} строгого режима
            </p>
            <p className="label verdict__final">Обжалованию не подлежит</p>
          </div>
        </aside>

        <div className="case-files__registry reveal">
          <div className="case-files__registry-head label" aria-hidden="true">
            <span>Опись материалов</span>
            <span>Нажмите на эпизод</span>
          </div>
          <ol className="case-files__list">
            {caseFiles.map((entry) => (
              <CaseFileEntry
                key={entry.id}
                entry={entry}
                expanded={openId === entry.id}
                onToggle={() => setOpenId((current) => (current === entry.id ? null : entry.id))}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
