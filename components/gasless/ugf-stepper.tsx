"use client"

import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Check, Loader2 } from "lucide-react"

export type UGFStep = "quote" | "settle" | "execute" | "confirm"

interface UGFStepperProps {
  currentStep: UGFStep
  className?: string
}

const steps: { key: UGFStep; label: string }[] = [
  { key: "quote", label: "Quote" },
  { key: "settle", label: "Settle" },
  { key: "execute", label: "Execute" },
  { key: "confirm", label: "Confirm" },
]

export function UGFStepper({ currentStep, className }: UGFStepperProps) {
  const currentIndex = steps.findIndex((s) => s.key === currentStep)

  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      {steps.map((step, index) => {
        const isComplete = index < currentIndex
        const isCurrent = index === currentIndex
        const isPending = index > currentIndex

        return (
          <div key={step.key} className="flex items-center gap-2">
            <motion.div
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium",
                isComplete && "bg-green-500/20 text-green-400",
                isCurrent && "bg-blue-500/20 text-blue-400",
                isPending && "bg-slate-500/20 text-slate-500"
              )}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              {isComplete && <Check className="w-4 h-4" />}
              {isCurrent && <Loader2 className="w-4 h-4 animate-spin" />}
              {step.label}
            </motion.div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "w-4 h-0.5",
                  index < currentIndex ? "bg-green-500" : "bg-slate-600"
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
