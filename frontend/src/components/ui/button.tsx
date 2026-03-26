import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive" | "glass"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-full text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none ring-offset-background duration-200",
          {
            "bg-zinc-900 text-white hover:bg-zinc-800 hover:shadow-lg transform active:scale-95 dark:bg-zinc-100 dark:text-zinc-900": variant === "default",
            "border border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800": variant === "outline",
            "hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800": variant === "ghost",
            "bg-red-500 text-white hover:bg-red-600 shadow-sm active:scale-95": variant === "destructive",
            "bg-white/60 backdrop-blur-md border border-white/50 hover:bg-white/80 text-zinc-800 active:scale-95 shadow-sm dark:bg-black/50 dark:border-white/10 dark:text-zinc-100": variant === "glass",
            "h-10 py-2 px-4": size === "default",
            "h-9 px-3": size === "sm",
            "h-12 px-8 text-base shadow-md": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
