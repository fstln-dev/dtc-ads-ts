"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface ToggleGroupProps {
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
  className?: string
}

interface ToggleGroupItemProps {
  value: string
  children: React.ReactNode
  className?: string
}

const ToggleGroupContext = React.createContext<{
  value: string
  onValueChange: (value: string) => void
} | undefined>(undefined)

function ToggleGroup({ value, onValueChange, children, className }: ToggleGroupProps) {
  return (
    <ToggleGroupContext.Provider value={{ value, onValueChange }}>
      <div className={cn("inline-flex items-center bg-muted p-1 rounded-lg gap-0.5", className)}>
        {children}
      </div>
    </ToggleGroupContext.Provider>
  )
}

function ToggleGroupItem({ value: itemValue, children, className }: ToggleGroupItemProps) {
  const context = React.useContext(ToggleGroupContext)
  if (!context) throw new Error("ToggleGroupItem must be used within ToggleGroup")

  const { value, onValueChange } = context
  const isActive = value === itemValue

  return (
    <button
      type="button"
      onClick={() => onValueChange(itemValue)}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        isActive
          ? "bg-background text-foreground shadow-sm"
          : "text-muted-foreground hover:bg-background/50 hover:text-foreground",
        className
      )}
    >
      {children}
    </button>
  )
}

export { ToggleGroup, ToggleGroupItem }
