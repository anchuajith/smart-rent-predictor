import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import API_BASE_URL from '../config/api'

const sessionDefinitions = [
  { role: 'agent', tokenKey: 'homeworth_agent_token', userKey: 'homeworth_agent_user', dashboard: '/agent/dashboard', profile: '/agent/profile' },
  { role: 'user', tokenKey: 'homeworth_user_token', userKey: 'homeworth_user_user', dashboard: '/customer/dashboard', profile: '/customer/profile' },
]

function readStoredSession() {
  for (const definition of sessionDefinitions) {
    const token = localStorage.getItem(definition.tokenKey)
    if (!token) continue
    try {
      const user = JSON.parse(localStorage.getItem(definition.userKey) || 'null')
      return user ? { ...definition, token, user } : { ...definition, token, user: null }
    } catch {
      return { ...definition, token, user: null }
    }
  }
  return null
}

function Header() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [session, setSession] = useState(readStoredSession)

  const closeMenu = () => {
    setMenuOpen(false)
    setLoginOpen(false)
    setAccountOpen(false)
  }

  useEffect(() => {
    let cancelled = false

    async function refreshSession() {
      const stored = readStoredSession()
      if (!stored) {
        if (!cancelled) setSession(null)
        return
      }

      if (stored.user) {
        if (!cancelled) setSession(stored)
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${stored.token}` },
        })
        const result = await response.json()
        const user = result.data?.user || result.user
        if (!response.ok || !result.success || !user || user.role !== stored.role || user.isActive === false || (stored.role === 'agent' && user.approvalStatus !== 'approved')) {
          localStorage.removeItem(stored.tokenKey)
          localStorage.removeItem(stored.userKey)
          if (!cancelled) setSession(null)
          return
        }
        localStorage.setItem(stored.userKey, JSON.stringify(user))
        if (!cancelled) setSession({ ...stored, user })
      } catch (error) {
        // Keep the locally cached name visible if the API is temporarily unavailable.
        if (!cancelled && !stored.user) setSession(null)
      }
    }

    refreshSession()
    const handleStorage = () => refreshSession()
    window.addEventListener('storage', handleStorage)
    window.addEventListener('homeworth:auth-changed', handleStorage)
    return () => {
      cancelled = true
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('homeworth:auth-changed', handleStorage)
    }
  }, [])

  const logout = () => {
    if (session) {
      localStorage.removeItem(session.tokenKey)
      localStorage.removeItem(session.userKey)
    }
    setSession(null)
    closeMenu()
    navigate('/', { replace: true })
  }

  const loginItems = [
    { name: 'User / Customer', path: '/customer/login' },
    { name: 'Agent', path: '/agent/login' },
    { name: 'Admin', path: '/admin/login' },
  ]

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
    { name: 'About', path: '/about' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'Compare', path: '/compare' },
    { name: 'FAQs', path: '/faqs' },
  ]

  const navClass = ({ isActive }) =>
    `font-medium transition duration-200 ${isActive ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600'}`

  const LoginDropdown = ({ mobile = false }) => (
    <div className={mobile ? 'w-full' : 'relative'}>
      <button
        type="button"
        onClick={() => { setLoginOpen(value => !value); setAccountOpen(false) }}
        aria-expanded={loginOpen}
        className={mobile
          ? 'w-full flex items-center justify-between px-4 py-3 rounded-lg font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition'
          : 'flex items-center gap-2 px-5 py-2.5 rounded-full border border-indigo-600 text-indigo-600 font-semibold hover:bg-indigo-50 transition'}
      >
        <span>Login</span>
        <svg className={`w-4 h-4 transition-transform ${loginOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {loginOpen && (
        <div className={mobile ? 'mt-1 ml-4 border-l-2 border-indigo-100 pl-3 flex flex-col gap-1' : 'absolute right-0 top-full mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50'}>
          {!mobile && <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Select your account</p>}
          {loginItems.map(item => (
            <Link key={item.path} to={item.path} onClick={closeMenu} className={mobile ? 'px-4 py-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-indigo-50 hover:text-indigo-600 transition' : 'block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition'}>
              {item.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  )

  const AccountDropdown = ({ mobile = false }) => {
    const name = session?.user?.name || session?.user?.fullName || session?.user?.email || (session?.role === 'agent' ? 'Agent' : 'Customer')
    return (
      <div className={mobile ? 'w-full' : 'relative'}>
        <button
          type="button"
          onClick={() => { setAccountOpen(value => !value); setLoginOpen(false) }}
          aria-expanded={accountOpen}
          className={mobile
            ? 'w-full flex items-center justify-between px-4 py-3 rounded-lg font-semibold text-indigo-700 hover:bg-indigo-50 transition'
            : 'flex items-center gap-2 max-w-[210px] px-4 py-2.5 rounded-full border border-indigo-600 text-indigo-700 font-semibold hover:bg-indigo-50 transition'}
        >
          <span className="truncate">{name}</span>
          <svg className={`w-4 h-4 shrink-0 transition-transform ${accountOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {accountOpen && (
          <div className={mobile ? 'mt-1 ml-4 border-l-2 border-indigo-100 pl-3 flex flex-col gap-1' : 'absolute right-0 top-full mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50'}>
            <Link to={session.profile} onClick={closeMenu} className="block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600">My Profile</Link>
            <Link to={session.dashboard} onClick={closeMenu} className="block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600">My Dashboard</Link>
            <button type="button" onClick={logout} className="w-full text-left px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50">Logout</button>
          </div>
        )}
      </div>
    )
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-4 flex items-center justify-between">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
          <div className="bg-indigo-600 text-white w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold">H</div>
          <div>
            <h1 className="text-2xl font-bold text-indigo-700">HomeWorth</h1>
            <p className="text-[10px] text-gray-500 tracking-widest uppercase">Smart Rent Predictor</p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
          {navItems.map(item => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'} className={navClass}>{item.name}</NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <Link to="/predict" className="bg-indigo-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-100">Predict Rent →</Link>
          <NavLink to="/favourites" className={({ isActive }) => `font-medium transition ${isActive ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600'}`}>♡ Favourites</NavLink>
          {session ? <AccountDropdown /> : <LoginDropdown />}
        </div>

        <button
          type="button"
          onClick={() => { setMenuOpen(value => !value); setLoginOpen(false); setAccountOpen(false) }}
          className="lg:hidden flex items-center justify-center w-10 h-10 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-navigation" className="lg:hidden bg-white border-t border-gray-100 shadow-lg">
          <nav className="max-w-7xl mx-auto px-5 py-5 flex flex-col gap-1">
            {navItems.map(item => (
              <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={closeMenu} className={({ isActive }) => `px-4 py-3 rounded-lg font-medium transition ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-indigo-600'}`}>
                {item.name}
              </NavLink>
            ))}
            <div className="border-t border-gray-100 mt-3 pt-3 flex flex-col gap-2">
              {session ? <AccountDropdown mobile /> : <LoginDropdown mobile />}
              <NavLink to="/favourites" onClick={closeMenu} className="px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50">♡ My Favorites</NavLink>
              <NavLink to="/saved-searches" onClick={closeMenu} className="px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50">Saved Searches</NavLink>
              <Link to="/predict" onClick={closeMenu} className="bg-indigo-600 text-white text-center px-5 py-3 rounded-full font-semibold hover:bg-indigo-700 transition mt-2">Predict Rent →</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Header
