"use client"

import { motion, AnimatePresence } from "framer-motion"
import { ReactNode } from "react"
import { ParticleBackground } from "./particle-background"

interface PageWrapperProps {
  children: ReactNode
  showParticles?: boolean
}

export function PageWrapper({ children, showParticles = true }: PageWrapperProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        className="min-h-screen bg-black"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        {showParticles && <ParticleBackground count={15} />}
        <div className="relative z-10">{children}</div>
      </motion.div>
    </AnimatePresence>
  )
}
