import { BookOpenText, ClipboardList, House, User } from 'lucide-react'
import type { ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const NAV = [
  { to: '/', label: 'Ana Sayfa', icon: House, match: (p: string) => p === '/' || p === '/tekrar' || p === '/ozet' || p === '/ara' },
  { to: '/ogrenme', label: 'Öğrenme', icon: BookOpenText, match: (p: string) => p.startsWith('/ogrenme') || p.startsWith('/ders') || p === '/pdf-ders' || p.startsWith('/sihirbaz') },
  { to: '/sinavlar', label: 'Sınavlar', icon: ClipboardList, match: (p: string) => p.startsWith('/sinav') },
  { to: '/profil', label: 'Profil', icon: User, match: (p: string) => p.startsWith('/profil') },
]

export function Layout() {
  const { pathname } = useLocation()
  return (
    <div className="app">
      <Outlet />
      <nav className="bottom-nav">
        {NAV.map(({ to, label, icon: Icon, match }) => (
          <NavLink key={to} to={to} className={match(pathname) ? 'active' : ''}>
            <Icon size={22} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export function Page({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <>
      <header className="top">{header}</header>
      <main className="content">{children}</main>
    </>
  )
}
