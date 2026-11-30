
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Properties', path: '/properties' },
    { name: 'About', path: '/about' },
    { name: 'How It Works', path: '/how-it-works' },
    { name: 'Compare', path: '/compare' },
    { name: 'FAQs', path: '/faqs' },
  ]

  const navClass = ({ isActive }) =>
    `font-medium transition duration-200 ${
      isActive
        ? 'text-indigo-600'
        : 'text-gray-600 hover:text-indigo-600'
    }`

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">

      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2"
        >
          <div className="bg-indigo-600 text-white w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold">
            H
          </div>

          <div>
            <h1 className="text-2xl font-bold text-indigo-700">
              HomeWorth
            </h1>
            <p className="text-[10px] text-gray-500 tracking-widest uppercase">
              Smart Rent Predictor
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={navClass}
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-4">

          <NavLink
            to="/favourites"
            className={({ isActive }) =>
              `font-medium transition ${
                isActive ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600'
              }`
            }
          >
            ♡ Favourites
          </NavLink>

          <Link
            to="/predict"
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-100"
          >
            Predict Rent →
          </Link>

        </div>

        {/* Mobile / Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="lg:hidden flex items-center justify-center w-10 h-10 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>

      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden bg-white border-t border-gray-100 shadow-lg"
        >
          <nav className="max-w-7xl mx-auto px-5 py-5 flex flex-col gap-1">

            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-lg font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-indigo-600'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}

            <div className="border-t border-gray-100 mt-3 pt-3 flex flex-col gap-2">

              <NavLink
                to="/favorites"
                onClick={closeMenu}
                className="px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                ♡ My Favorites
              </NavLink>

              <NavLink
                to="/saved-searches"
                onClick={closeMenu}
                className="px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                Saved Searches
              </NavLink>

              <Link
                to="/predict"
                onClick={closeMenu}
                className="bg-indigo-600 text-white text-center px-5 py-3 rounded-full font-semibold hover:bg-indigo-700 transition mt-2"
              >
                Predict Rent →
              </Link>

            </div>

          </nav>
        </div>
      )}

    </header>
  )
}

export default Header
