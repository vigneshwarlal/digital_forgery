"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ShieldCheck, Upload, LayoutDashboard, Settings } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Verify", href: "/upload", icon: Upload },
    { name: "Admin Queue", href: "/admin", icon: ShieldCheck },
  ];

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
      <div className="glass-card rounded-full px-6 py-3 flex items-center space-x-6 backdrop-blur-2xl bg-white/60 dark:bg-black/40 border border-white/20 dark:border-white/10 shadow-lg">
        <div className="flex items-center space-x-2 mr-6 text-zinc-900 dark:text-white">
          <ShieldCheck className="w-6 h-6 text-blue-500" />
          <span className="font-semibold text-sm tracking-tight hidden sm:block">Aegis Verifier</span>
        </div>
        
        <div className="flex items-center space-x-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== "/");
            
            return (
              <Link
                key={link.name}
                href={link.href}
                className={cn(
                  "relative px-4 py-2 flex items-center space-x-2 rounded-full text-sm font-medium transition-all duration-300",
                  isActive
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800"
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline-block">{link.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
