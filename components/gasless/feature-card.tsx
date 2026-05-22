"use client"

import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

interface FeatureCardProps {
  title: string
  description: string
  icon: string
  tags: string[]
  href: string
  gradient: "blue-cyan" | "purple-pink" | "cyan-green"
  featured?: boolean
  className?: string
}

const gradientStyles = {
  "blue-cyan": "from-blue-500/20 to-cyan-500/20 hover:from-blue-500/30 hover:to-cyan-500/30",
  "purple-pink": "from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30",
  "cyan-green": "from-cyan-500/20 to-green-500/20 hover:from-cyan-500/30 hover:to-green-500/30",
}

const borderGradients = {
  "blue-cyan": "border-blue-500/30",
  "purple-pink": "border-purple-500/30",
  "cyan-green": "border-cyan-500/30",
}

export function FeatureCard({
  title,
  description,
  icon,
  tags,
  href,
  gradient,
  featured = false,
  className,
}: FeatureCardProps) {
  return (
    <Link href={href}>
      <motion.div
        className={cn(
          "relative bg-gradient-to-br backdrop-blur-xl border rounded-2xl p-6",
          "transition-all duration-300 cursor-pointer group",
          "hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(99,102,241,0.2)]",
          gradientStyles[gradient],
          borderGradients[gradient],
          featured && "ring-2 ring-yellow-500/50",
          className
        )}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.3 }}
      >
        {featured && (
          <span className="absolute top-4 right-4 bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full text-xs font-semibold">
            FEATURED
          </span>
        )}
        
        <div className="text-4xl mb-4">{icon}</div>
        
        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-slate-400 mb-4">{description}</p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 bg-white/10 rounded-full text-xs text-slate-300"
            >
              {tag}
            </span>
          ))}
        </div>
        
        <div className="flex items-center gap-2 text-blue-400 font-medium group-hover:gap-3 transition-all">
          Explore <ArrowRight className="w-4 h-4" />
        </div>
      </motion.div>
    </Link>
  )
}
