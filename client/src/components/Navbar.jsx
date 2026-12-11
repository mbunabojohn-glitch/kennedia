import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ME_QUERY_KEY } from '../hooks/useMe.js'
import { usePostJob } from '../hooks/usePostJob.js'
import { logoutUser } from '../lib/auth.js'
import { useAuthStore } from '../store/authStore.js'

const NAV_ITEMS = [
  {
    label: 'Job seeker',
    to: '/jobs',
    children: [
      { label: 'Browse jobs', to: '/jobs' },
      { label: 'Saved jobs', to: '/saved-jobs' },
      { label: 'Job alerts', to: '/job-alerts' },
      { label: 'Career advice', to: '/career-advice' },
    ],
  },
  {
    label: 'Employers',
    to: '/employers',
    children: [
      { label: 'Post a job', to: '/employers', postJob: true },
      { label: 'How it works', to: '/employers' },
    ],
  },
  { label: 'Services', to: '/services' },
  {
    label: 'Company',
    to: '/about',
    children: [
      { label: 'About us', to: '/about' },
      { label: 'Blog', to: '/blog' },
      { label: 'Help center', to: '/help-center' },
      { label: 'Contact us', to: '/contact' },
    ],
  },
]

const AUTH_LINKS = [
  { label: 'Login', to: '/login', outline: false },
  { label: 'Sign up', to: '/signup', outline: true },
]

function ChevronDown({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5.5 7.5 10 12l4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Logo() {
  return (
    <Link to="/" className="flex items-center">
      <img
        src="/images/brand/logo.jpeg"
        alt="Kennedia Jobs"
        className="h-9 w-auto xl:h-11"
      />
    </Link>
  )
}

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openSection, setOpenSection] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  // Label of the desktop dropdown that is currently open (null when none).
  const [openDesktop, setOpenDesktop] = useState(null)
  const menuRef = useRef(null)
  const navRef = useRef(null)
  // Pending "close the dropdown" timer, so a short mouse-leave delay can be
  // cancelled when the pointer re-enters the trigger or the panel.
  const closeTimerRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  // Last pathname seen, used to detect route changes during render.
  const [currentPath, setCurrentPath] = useState(location.pathname)
  // Adds a soft shadow to the sticky bar once the page has been scrolled.
  const [scrolled, setScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 8,
  )
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const openDropdown = (label) => {
    cancelClose()
    setOpenDesktop(label)
  }

  const scheduleClose = () => {
    cancelClose()
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null
      setOpenDesktop(null)
    }, 150)
  }

  const toggleDropdown = (label) => {
    cancelClose()
    setOpenDesktop((current) => (current === label ? null : label))
  }

  const closeMobile = () => {
    setMobileOpen(false)
    setOpenSection(null)
  }

  const toggleSection = (label) => {
    setOpenSection((current) => (current === label ? null : label))
  }

  // Close the user menu when clicking anywhere outside it.
  useEffect(() => {
    if (!menuOpen) return undefined
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuOpen])

  // Close every dropdown/menu as soon as the route changes. Using the
  // render-phase "adjust state when input changes" pattern (instead of an
  // effect) also covers browser back/forward navigation.
  if (currentPath !== location.pathname) {
    setCurrentPath(location.pathname)
    setOpenDesktop(null)
    setMenuOpen(false)
  }

  // Close an open desktop dropdown when clicking outside the primary nav.
  useEffect(() => {
    if (!openDesktop) return undefined
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDesktop(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [openDesktop])

  // Escape closes the desktop dropdown and the user menu.
  useEffect(() => {
    if (!openDesktop && !menuOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenDesktop(null)
        setMenuOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [openDesktop, menuOpen])

  // Toggle the navbar shadow when the page is scrolled at all.
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Clear any pending close timer when the navbar unmounts.
  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) clearTimeout(closeTimerRef.current)
    },
    [],
  )

  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // Clear the local session even if the request fails.
    }
    setUser(null)
    queryClient.setQueryData(ME_QUERY_KEY, null)
    setMenuOpen(false)
    closeMobile()
    navigate('/')
  }

  const initial = user?.name?.charAt(0)?.toUpperCase() ?? ''
  const { to: postJobPath, onPostJob } = usePostJob()

  return (
    <header
      className={`sticky top-0 z-50 border-b border-slate-200 bg-[#F7F7F7] transition-shadow duration-200 motion-reduce:transition-none ${
        scrolled ? 'navbar-scrolled' : ''
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: logo */}
        <div className="flex flex-1 items-center">
          <Logo />
        </div>

        {/* Center: primary navigation (desktop) */}
        <nav ref={navRef} className="hidden items-center gap-1 xl:flex">
          {NAV_ITEMS.map((item) =>
            item.children ? (
              <div
                key={item.label}
                className="relative"
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') openDropdown(item.label)
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === 'mouse') scheduleClose()
                }}
                onFocus={() => openDropdown(item.label)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    scheduleClose()
                  }
                }}
              >
                {/* Hover open/close is limited to real pointers; touch devices
                    rely on the trigger click toggling the menu. */}
                <Link
                  to={item.to}
                  onClick={() => toggleDropdown(item.label)}
                  aria-haspopup="true"
                  aria-expanded={openDesktop === item.label}
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-brand-slate transition-colors hover:text-brand-emerald"
                >
                  {item.label}
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                      openDesktop === item.label ? 'rotate-180' : ''
                    }`}
                  />
                </Link>
                {/*
                  The wrapper sits flush against the trigger (top-full) and its
                  pt-2 is a transparent bridge, so moving the pointer from the
                  trigger down into the panel never leaves the hover area.
                */}
                <div
                  className={`absolute left-0 top-full z-50 w-56 pt-2 transition-all duration-200 ${
                    openDesktop === item.label
                      ? 'visible opacity-100'
                      : 'invisible opacity-0'
                  }`}
                >
                  <div className="rounded-xl border border-slate-100 bg-white p-2 shadow-lg shadow-slate-900/5">
                    {item.children.map((child) => (
                      <Link
                        key={child.label}
                        to={child.postJob ? postJobPath : child.to}
                        onClick={(event) => {
                          if (child.postJob) onPostJob(event)
                          cancelClose()
                          setOpenDesktop(null)
                        }}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-brand-mint hover:text-brand-emerald"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-brand-slate transition-colors hover:text-brand-emerald"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        {/* Right: account actions (desktop) */}
        <div className="hidden flex-1 items-center justify-end gap-3 xl:flex">
          {user ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-brand-slate transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-emerald text-xs font-bold text-white">
                  {initial}
                </span>
                <span className="max-w-32 truncate">{user.name}</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-slate-100 bg-white p-2 shadow-lg shadow-slate-900/5"
                >
                  {user.role === 'employer' && (
                    <Link
                      to="/dashboard"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-brand-mint hover:text-brand-emerald"
                    >
                      Dashboard
                    </Link>
                  )}
                  {user.role === 'seeker' && (
                    <>
                      <Link
                        to="/my-applications"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-brand-mint hover:text-brand-emerald"
                      >
                        My applications
                      </Link>
                      <Link
                        to="/my-profile"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-brand-mint hover:text-brand-emerald"
                      >
                        My profile
                      </Link>
                    </>
                  )}
                  <Link
                    to="/account"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-brand-mint hover:text-brand-emerald"
                  >
                    Account settings
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-brand-mint hover:text-brand-emerald"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            AUTH_LINKS.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className={
                  action.outline
                    ? 'inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full border border-brand-green px-5 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green hover:text-white'
                    : 'inline-flex h-10 shrink-0 items-center whitespace-nowrap text-sm font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70'
                }
              >
                {action.label}
              </Link>
            ))
          )}
          <Link
            to={postJobPath}
            onClick={onPostJob}
            className="btn-primary inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full px-5 text-sm font-semibold shadow-sm"
          >
            Post a job
          </Link>
        </div>

        {/* Mobile: hamburger toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-brand-slate transition-colors hover:bg-brand-mint xl:hidden"
        >
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            {mobileOpen ? (
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile: collapsed menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-[#F7F7F7] px-4 pb-6 pt-3 sm:px-6 xl:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) =>
              item.children ? (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => toggleSection(item.label)}
                    aria-expanded={openSection === item.label}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-base font-semibold text-brand-slate transition-colors hover:bg-brand-mint"
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                        openSection === item.label ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openSection === item.label && (
                    <div className="ml-3 flex flex-col gap-1 border-l border-slate-200 pl-3">
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          to={child.postJob ? postJobPath : child.to}
                          onClick={(event) => {
                            if (child.postJob) onPostJob(event)
                            closeMobile()
                          }}
                          className="tap-target flex items-center rounded-lg px-3 py-3 text-base font-medium text-slate-600 transition-colors hover:bg-brand-mint hover:text-brand-emerald"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={closeMobile}
                  className="rounded-lg px-3 py-3 text-base font-semibold text-brand-slate transition-colors hover:bg-brand-mint"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4">
            {user ? (
              <>
                <div className="flex items-center gap-3 px-3 py-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-emerald text-sm font-bold text-white">
                    {initial}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-brand-slate">
                      {user.name}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {user.role === 'employer' ? 'Employer' : 'Job seeker'}
                    </span>
                  </span>
                </div>
                {user.role === 'employer' && (
                  <Link
                    to="/dashboard"
                    onClick={closeMobile}
                    className="rounded-lg px-3 py-3 text-base font-semibold text-brand-slate transition-colors hover:bg-brand-mint"
                  >
                    Dashboard
                  </Link>
                )}
                {user.role === 'seeker' && (
                  <>
                    <Link
                      to="/my-applications"
                      onClick={closeMobile}
                      className="rounded-lg px-3 py-3 text-base font-semibold text-brand-slate transition-colors hover:bg-brand-mint"
                    >
                      My applications
                    </Link>
                    <Link
                      to="/my-profile"
                      onClick={closeMobile}
                      className="rounded-lg px-3 py-3 text-base font-semibold text-brand-slate transition-colors hover:bg-brand-mint"
                    >
                      My profile
                    </Link>
                  </>
                )}
                <Link
                  to="/account"
                  onClick={closeMobile}
                  className="rounded-lg px-3 py-3 text-base font-semibold text-brand-slate transition-colors hover:bg-brand-mint"
                >
                  Account settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-3 text-left text-base font-semibold text-brand-emerald transition-colors hover:bg-brand-mint"
                >
                  Logout
                </button>
              </>
            ) : (
              AUTH_LINKS.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  onClick={closeMobile}
                  className={
                    action.outline
                      ? 'flex h-11 w-full items-center justify-center rounded-full border border-brand-green text-base font-semibold text-brand-green transition-colors hover:bg-brand-green hover:text-white'
                      : 'flex h-11 w-full items-center justify-center rounded-full text-base font-semibold text-brand-emerald transition-colors hover:bg-brand-mint'
                  }
                >
                  {action.label}
                </Link>
              ))
            )}
            <Link
              to={postJobPath}
              onClick={(event) => {
                onPostJob(event)
                closeMobile()
              }}
              className="flex h-11 w-full items-center justify-center rounded-full btn-primary text-base font-semibold"
            >
              Post a job
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
