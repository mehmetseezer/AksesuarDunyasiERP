import Link from "next/link"
import { Button } from "@/components/ui/button"

export function Navbar() {
  return (
    <header className="fixed top-0 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="text-xl font-bold tracking-tighter text-indigo-600">
          NEXUS
        </div>
        <nav className="hidden md:flex gap-6 text-sm font-medium text-zinc-600">
          <Link href="#features" className="hover:text-indigo-600">Özellikler</Link>
          <Link href="#pricing" className="hover:text-indigo-600">Fiyatlandırma</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" className="text-zinc-600">Giriş Yap</Button>
          </Link>
          <Button className="bg-indigo-600 hover:bg-indigo-700">Hemen Başla</Button>
        </div>
      </div>
    </header>
  )
}