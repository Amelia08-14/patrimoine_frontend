"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { LayoutDashboard, Users, FileText, Coins, LogOut, Search, User as UserIcon, Building2, Loader2, BookOpen, Mail, Star, ChevronDown, BarChart3, Menu, X, Megaphone, MessageSquare, Handshake } from "lucide-react"
import { cn } from "@/lib/utils"

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

function GlobalSearch() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<{ users: any[]; announces: any[] }>({ users: [], announces: [] })
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ users: [], announces: [] })
      return
    }
    setLoading(true)
    const timer = setTimeout(async () => {
      try {
        const token = localStorage.getItem('admin_token')
        const res = await fetch(`${API_URL}/admin/search?q=${encodeURIComponent(query)}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) setResults(await res.json())
      } catch { /* réseau indisponible */ }
      finally { setLoading(false) }
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const hasResults = results.users.length > 0 || results.announces.length > 0

  return (
    <div className="relative w-full max-w-md" ref={boxRef}>
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl px-4 py-2.5 focus-within:border-[#00BFA6]/40 transition-colors">
        <Search className="h-4 w-4 text-gray-400 shrink-0" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Rechercher un utilisateur, une annonce..."
          className="w-full text-sm outline-none bg-transparent"
        />
        {loading && <Loader2 className="h-4 w-4 text-gray-300 animate-spin shrink-0" />}
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute top-full left-0 mt-2 w-full bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 max-h-96 overflow-y-auto">
          {!loading && !hasResults ? (
            <p className="px-4 py-3 text-sm text-gray-400">Aucun résultat pour « {query} »</p>
          ) : (
            <>
              {results.users.length > 0 && (
                <div className="py-1">
                  <p className="px-4 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Utilisateurs</p>
                  {results.users.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => { router.push(`/admin/users?search=${encodeURIComponent(u.email)}`); setOpen(false) }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 text-left"
                    >
                      {u.companyName ? <Building2 className="h-4 w-4 text-[#00BFA6] shrink-0" /> : <UserIcon className="h-4 w-4 text-gray-400 shrink-0" />}
                      <span className="truncate">
                        <span className="font-bold text-gray-900">{u.companyName || `${u.firstName || ''} ${u.lastName || ''}`.trim()}</span>
                        <span className="text-gray-400"> — {u.email}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {results.announces.length > 0 && (
                <div className="py-1 border-t border-gray-50">
                  <p className="px-4 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Annonces</p>
                  {results.announces.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => { router.push(`/admin/announces?search=${encodeURIComponent(a.reference)}`); setOpen(false) }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-50 text-left"
                    >
                      <FileText className="h-4 w-4 text-gray-400 shrink-0" />
                      <span className="truncate">
                        <span className="font-bold text-gray-900">{a.title || a.reference}</span>
                        <span className="text-gray-400"> — Réf. {a.reference}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function ProfileMenu({ adminUser }: { adminUser: { firstName?: string; lastName?: string; email?: string } | null }) {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const name = adminUser?.firstName ? `${adminUser.firstName} ${adminUser.lastName || ''}`.trim() : (adminUser?.email || 'Admin')
  const initial = (adminUser?.firstName || adminUser?.email || 'A').charAt(0).toUpperCase()

  const logout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    window.location.href = '/admin/login'
  }

  return (
    <div className="relative shrink-0" ref={boxRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-2xl border border-gray-200 bg-white hover:border-gray-300 transition-colors"
      >
        <span className="h-8 w-8 rounded-full bg-[#00BFA6] text-white flex items-center justify-center text-sm font-bold shrink-0">
          {initial}
        </span>
        <span className="text-sm font-semibold text-[#003B4A] max-w-[120px] truncate">{name}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-gray-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-50">
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" /> Déconnexion
          </button>
        </div>
      )}
    </div>
  )
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [adminUser, setAdminUser] = useState<any>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  // Messages non lus envoyés par les utilisateurs à l'administration (badge du menu "Messages").
  const [unreadMessages, setUnreadMessages] = useState(0)
  // Recherches confiées en attente de validation (badge du menu « Recherches confiées »).
  const [pendingResearches, setPendingResearches] = useState(0)

  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    if (!token) return
    const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
    const refresh = () => {
      fetch(`${api}/admin/messages/unread-count`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d) setUnreadMessages(d.count || 0) })
        .catch(() => {})
      fetch(`${api}/entrusted-research/admin/pending-count`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => { if (d) setPendingResearches(d.count || 0) })
        .catch(() => {})
    }
    refresh()
    const id = setInterval(refresh, 30000)
    // La page Messages prévient quand elle marque une conversation comme lue (badge à jour sans attendre).
    window.addEventListener('admin-messages-read', refresh)
    window.addEventListener('admin-researches-changed', refresh)
    return () => { clearInterval(id); window.removeEventListener('admin-messages-read', refresh); window.removeEventListener('admin-researches-changed', refresh) }
  }, [pathname])

  // La navigation ferme le tiroir mobile automatiquement à chaque changement de page
  useEffect(() => { setSidebarOpen(false) }, [pathname])

  const navigation = [
    { name: "Tableau de bord", href: "/admin", icon: LayoutDashboard },
    { name: "Annonces", href: "/admin/announces", icon: FileText },
    { name: "Recherches confiées", href: "/admin/researches", icon: Handshake },
    { name: "Utilisateurs", href: "/admin/users", icon: Users },
    { name: "Points & Achats", href: "/admin/points", icon: Coins },
    { name: "Messages", href: "/admin/messages", icon: MessageSquare },
    { name: "Contenu du site", href: "/admin/content", icon: BookOpen },
    { name: "Publicités", href: "/admin/ads", icon: Megaphone },
    { name: "Requêtes Contact", href: "/admin/contacts", icon: Mail },
    { name: "KPI Première Page", href: "/admin/kpis", icon: Star },
    { name: "KPI Points & Boutiques", href: "/admin/points-kpi", icon: BarChart3 },
  ]

  // Déconnexion automatique après 30 min sans activité (souris, clavier, toucher, défilement).
  // La dernière activité est gardée dans localStorage : elle vaut pour tous les onglets admin
  // ouverts, et un onglet rouvert après plus de 30 min renvoie aussi vers la connexion.
  useEffect(() => {
    const IDLE_MS = 30 * 60 * 1000
    const KEY = 'admin_last_activity'
    const expire = () => {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      localStorage.removeItem(KEY)
      window.location.href = '/admin/login?inactivite=1'
    }
    const last = Number(localStorage.getItem(KEY) || 0)
    if (last && Date.now() - last > IDLE_MS && localStorage.getItem('admin_token')) {
      expire()
      return
    }
    let lastWrite = 0
    const touch = () => {
      const now = Date.now()
      if (now - lastWrite < 15000) return // une écriture toutes les 15 s suffit
      lastWrite = now
      localStorage.setItem(KEY, String(now))
    }
    touch()
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'wheel'] as const
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }))
    const timer = window.setInterval(() => {
      const l = Number(localStorage.getItem(KEY) || 0)
      if (Date.now() - l > IDLE_MS) expire()
    }, 30000)
    return () => {
      events.forEach((e) => window.removeEventListener(e, touch))
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    // Check for ADMIN user specifically
    const adminUserStr = localStorage.getItem('admin_user')
    const adminToken = localStorage.getItem('admin_token')

    if (!adminUserStr || !adminToken) {
      window.location.href = '/admin/login'
      return
    }

    try {
        const user = JSON.parse(adminUserStr)
        if (user.userType !== 'ADMIN') {
          // Should not happen if login page logic is correct, but double check
          localStorage.removeItem('admin_token')
          localStorage.removeItem('admin_user')
          window.location.href = '/admin/login'
          return
        }
        setAdminUser(user)
    } catch (e) {
        window.location.href = '/admin/login'
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      {/* Fond assombri derrière le tiroir mobile — ferme au clic */}
      {sidebarOpen && (
        <button
          aria-label="Fermer le menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#003B4A]/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Sidebar — tiroir coulissant sous lg, fixe et toujours visible à partir de lg */}
      <div
        className={cn(
          "w-72 lg:w-64 bg-white border-r border-gray-100 flex flex-col fixed h-full inset-y-0 z-50 transition-transform duration-300 ease-out",
          "lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <img src="/logo.png" alt="Patrimoine Immobilier" className="h-11 w-auto object-contain" />
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 -mr-1.5 rounded-xl text-gray-400 hover:bg-gray-50 hover:text-[#003B4A]"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-2xl transition-colors",
                  isActive
                    ? "bg-[#00BFA6] text-white shadow-lg shadow-[#00BFA6]/25"
                    : "text-[#003B4A]/70 hover:bg-[#00BFA6]/[0.06] hover:text-[#003B4A]"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
                {item.href === "/admin/researches" && pendingResearches > 0 && (
                  <span className={cn(
                    "ml-auto min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-black flex items-center justify-center",
                    isActive ? "bg-white text-[#00BFA6]" : "bg-amber-500 text-white"
                  )}>
                    {pendingResearches > 99 ? "99+" : pendingResearches}
                  </span>
                )}
                {item.href === "/admin/messages" && unreadMessages > 0 && (
                  <span className={cn(
                    "ml-auto min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-black flex items-center justify-center",
                    isActive ? "bg-white text-[#00BFA6]" : "bg-red-500 text-white"
                  )}>
                    {unreadMessages > 99 ? "99+" : unreadMessages}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => window.location.href = '/'}
            className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#003B4A]/60 hover:text-[#003B4A] hover:bg-gray-50 rounded-2xl w-full transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Retour au site
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-8 min-w-0">
        <header className="flex items-center justify-between mb-6 lg:mb-8 gap-3 sm:gap-4 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden shrink-0 p-2 rounded-xl border border-gray-200 bg-white text-[#003B4A] hover:bg-gray-50"
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="text-base sm:text-lg font-bold text-[#003B4A] font-brand truncate">
                  Bonjour{adminUser?.firstName ? `, ${adminUser.firstName}` : ''}
                </p>
                <p className="text-xs text-gray-400 hidden sm:block">
                  {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-1 justify-end min-w-0 order-3 sm:order-none basis-full sm:basis-auto">
              <GlobalSearch />
              <ProfileMenu adminUser={adminUser} />
            </div>
        </header>
        {children}
      </div>
    </div>
  )
}
