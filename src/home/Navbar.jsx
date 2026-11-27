import { useEffect, useState } from 'react'
import { MenuIcon, CloseIcon } from './icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import './Navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const isAuthActive = hash.startsWith('#/login') || hash.startsWith('#/signup')
  const isAboutActive = hash.startsWith('#/about')

  const handleLogout = () => {
    setOpen(false)
    logout()
    window.location.hash = '#/'
  }

  const links = (
    <>
      <a href="#/" onClick={() => setOpen(false)}>
        Home
      </a>
      <a href="#/about" className={isAboutActive ? 'navbar__link--active' : ''} onClick={() => setOpen(false)}>
        About
      </a>
    </>
  )

  const account = user ? (
    <>
      <span className="navbar__user" title={user.email}>
        {user.name}
      </span>
      <button type="button" className="navbar__login navbar__logout" onClick={handleLogout}>
        Log out
      </button>
    </>
  ) : (
    <a
      href="#/login"
      className={`navbar__login ${isAuthActive ? 'navbar__login--active' : ''}`}
      onClick={() => setOpen(false)}
    >
      Log in
    </a>
  )

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <div className="navbar__brand">
          <span className="navbar__name">syncBoard</span>
        </div>

        <nav className="navbar__links navbar__links--desktop">{links}</nav>

        <div className="navbar__actions navbar__actions--desktop">
          {account}
          <a className="btn btn--primary btn--sm" href="#/rooms">
            Open a board
          </a>
        </div>

        <button
          className="navbar__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {open && (
        <div className="navbar__mobile-panel">
          <nav className="navbar__links navbar__links--mobile">{links}</nav>
          <div className="navbar__actions navbar__actions--mobile">
            {account}
            <a className="btn btn--primary btn--sm" href="#/rooms" onClick={() => setOpen(false)}>
              Open a board
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
