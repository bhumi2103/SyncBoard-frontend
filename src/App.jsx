import { useEffect, useState } from 'react'
import Navbar from './home/Navbar.jsx'
import Hero from './home/Hero.jsx'
import BoardPreview from './home/BoardPreview.jsx'
import Features from './home/Features.jsx'
import HowItWorks from './home/HowItWorks.jsx'
import Footer from './home/Footer.jsx'
import ConnectionToast from './home/ConnectionToast.jsx'
import { ConnectionProvider } from './context/ConnectionContext.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import BoardPage from './board/BoardPage.jsx'
import JoinRoomPage from './pages/JoinRoom/JoinRoomPage.jsx'
import LoginPage from './pages/Auth/LoginPage.jsx'
import SignupPage from './pages/Auth/SignupPage.jsx'
import AboutPage from './about/AboutPage.jsx'


function parseHash(hash) {
  const clean = hash.replace(/^#/, '') || '/'
  const [path, queryString] = clean.split('?')
  return { path: path || '/', params: new URLSearchParams(queryString || '') }
}

function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return hash
}

function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <BoardPreview />
      <Features />
      <HowItWorks />
      <Footer />
    </>
  )
}

function Splash({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
      <div>{children}</div>
    </div>
  )
}

const PROTECTED = new Set(['/rooms', '/board'])
const AUTH_PAGES = new Set(['/login', '/signup'])

function Router() {
  const hash = useHashRoute()
  const { path, params } = parseHash(hash)
  const { user, loading, serverError, retry } = useAuth()

  const needsLogin = PROTECTED.has(path) && !user && !loading && !serverError
  const alreadyLoggedIn = AUTH_PAGES.has(path) && user
  const missingRoom = path === '/board' && !params.get('room')

  
  useEffect(() => {
    if (needsLogin) {
      window.location.hash = `#/login?next=${encodeURIComponent(hash || '#/rooms')}`
    } else if (alreadyLoggedIn) {
      const next = params.get('next')
      window.location.hash = next && next.startsWith('#/') ? next : '#/rooms'
    } else if (missingRoom) {
      window.location.hash = '#/rooms'
    }
  }, [needsLogin, alreadyLoggedIn, missingRoom, hash]) 

  if (loading) return <Splash>Loading…</Splash>

  if (PROTECTED.has(path) && serverError) {
    return (
      <Splash>
        <h2 style={{ marginBottom: 8 }}>Can&apos;t reach the server</h2>
        <p style={{ color: 'var(--color-body)', marginBottom: 20 }}>
          Make sure the syncBoard backend is running, then try again.
        </p>
        <button className="btn btn--primary" onClick={retry}>
          Try again
        </button>
      </Splash>
    )
  }

  if (needsLogin || alreadyLoggedIn || missingRoom) return null

  switch (path) {
    case '/rooms':
      return <JoinRoomPage />
    case '/board':
      return <BoardPage key={params.get('room')} code={params.get('room')} />
    case '/login':
      return <LoginPage />
    case '/signup':
      return <SignupPage />
    case '/about':
      return <AboutPage />
    default:
      return <HomePage />
  }
}

export default function App() {
  return (
    <ConnectionProvider>
      <AuthProvider>
        <Router />
        <ConnectionToast />
      </AuthProvider>
    </ConnectionProvider>
  )
}
