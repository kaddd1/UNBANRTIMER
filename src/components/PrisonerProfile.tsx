import avatar from '../assets/avatar.jpg'
import { profile } from '../config/countdown'
import './PrisonerProfile.css'

export function PrisonerProfile() {
  return (
    <div className="prisoner" role="group" aria-label="Профиль заключённого">
      <div className="prisoner__photo">
        <img src={avatar} alt={`Аватар ${profile.nickname}`} width={184} height={184} decoding="async" loading="lazy" />
        <span className="prisoner__plate label" aria-hidden="true">№ {profile.caseNumber}</span>
      </div>
      <div className="prisoner__identity">
        <p className="label">Заключённый</p>
        <h3 className="prisoner__nickname">{profile.nickname}</h3>
        <p className="prisoner__status label">
          <span className="signal-dot" aria-hidden="true" />
          Отбывает наказание
        </p>
      </div>
    </div>
  )
}
