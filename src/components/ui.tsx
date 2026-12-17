import { ArrowLeft, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export function BackHeader({
  title, subtitle, badge, right, to,
}: { title: string; subtitle?: string; badge?: ReactNode; right?: ReactNode; to?: string }) {
  const navigate = useNavigate()
  return (
    <div className="back-header">
      <button className="icon-btn" aria-label="Geri" onClick={() => (to ? navigate(to) : navigate(-1))}>
        <ArrowLeft size={24} />
      </button>
      {badge != null && <div className="num-badge">{badge}</div>}
      <div className="titles">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

export function Tile({
  to, icon: Icon, title, done, tone,
}: { to: string; icon: LucideIcon; title: string; done?: boolean; tone?: 'green' | 'orange' }) {
  return (
    <Link to={to} className={`tile ${tone ?? ''}`}>
      <span className="tile-icon"><Icon size={26} /></span>
      <span className="tile-title">{title}</span>
      {done && <span className="tile-dot" title="Açıldı" />}
    </Link>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  )
}
