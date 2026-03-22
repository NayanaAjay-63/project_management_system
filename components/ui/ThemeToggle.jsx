"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Sun, Moon } from "lucide-react"

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="w-8 h-8 rounded-full border-2 border-transparent" />
  }

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="p-2 border-2 border-brutal-border neo-card flex items-center justify-center hover:opacity-80 transition-opacity"
      title="Toggle Light/Dark Mode"
      style={{
        background: 'var(--brutal-card)',
        borderColor: 'var(--brutal-border)',
        boxShadow: '2px 2px 0px 0px var(--brutal-shadow)',
        borderRadius: '0px'
      }}
    >
      {theme === "dark" ? (
        <Sun size={18} className="text-brutal-text" />
      ) : (
        <Moon size={18} className="text-brutal-text" />
      )}
    </button>
  )
}
