import type { ReactNode } from 'react'

interface SectionHeadingProps {
  id: string
  index: string
  eyebrow: string
  title: string
  accent: string
  aside?: ReactNode
}

export function SectionHeading({ id, index, eyebrow, title, accent, aside }: SectionHeadingProps) {
  return (
    <header className="section-heading reveal">
      <div>
        <p className="section-heading__eyebrow label">
          <span className="section-heading__index">{index}</span>
          <span aria-hidden="true">/</span>
          {eyebrow}
        </p>
        <h2 id={id}>{title} <span>{accent}</span></h2>
      </div>
      {aside}
    </header>
  )
}
