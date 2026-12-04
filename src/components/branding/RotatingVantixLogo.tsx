import { motion } from 'framer-motion'
import { APP_DISPLAY_NAME } from '../../constants/app'

const LOGO_SIZE_CLASS = {
  hero: 'w-56 sm:w-72',
  compact: 'w-44 sm:w-40 md:w-32',
} as const

/** Standalone V mark (no wordmark) — light / dark. */
const V_MARK = {
  light: '/assets/whitevantixicon-square.png',
  dark: '/assets/vantix-store-icon-512.png',
} as const

/** Combined lockup used by auth / legacy hero (V + wordmark in one file). */
const COMBINED_LOCKUP = {
  light: '/assets/logo-white.jpeg',
  dark: '/assets/logo-dark.png',
} as const

type RotatingVantixLogoProps = {
  className?: string
  variant?: keyof typeof LOGO_SIZE_CLASS
  /**
   * Spin only the V symbol (same rotateY animation as MainNav / auth).
   * The VANTIX wordmark underneath stays static. Use this on the landing hero card.
   */
  staticWordmark?: boolean
  alt?: string
}

const rotateTransition = { repeat: Infinity, duration: 6, ease: 'linear' as const }

/** לוגו Vantix מסתובב — אותה לוגיקה כמו בעמוד הבית. */
export function RotatingVantixLogo({
  className = '',
  variant = 'hero',
  staticWordmark = false,
  alt,
}: RotatingVantixLogoProps) {
  const logoImgClass = LOGO_SIZE_CLASS[variant]
  const label = alt ?? APP_DISPLAY_NAME
  const lightSrc = staticWordmark ? V_MARK.light : COMBINED_LOCKUP.light
  const darkSrc = staticWordmark ? V_MARK.dark : COMBINED_LOCKUP.dark

  return (
    <div
      className={`flex flex-col items-center ${className}`}
      style={{ perspective: '1000px' }}
      role={staticWordmark ? 'img' : undefined}
      aria-label={staticWordmark ? label : undefined}
    >
      <motion.div
        className="flex flex-col items-center"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: 360 }}
        transition={rotateTransition}
      >
        <img
          src={lightSrc}
          alt={staticWordmark ? '' : label}
          className={`${logoImgClass} rounded-2xl object-contain dark:hidden`}
          draggable={false}
        />
        <img
          src={darkSrc}
          alt={staticWordmark ? '' : label}
          className={`hidden ${logoImgClass} rounded-2xl object-contain dark:block`}
          draggable={false}
        />
      </motion.div>
      {staticWordmark ? (
        <span
          className="mt-3 font-display text-3xl font-extrabold tracking-tight text-vantix-fg sm:text-4xl"
          aria-hidden="true"
        >
          VANTIX
        </span>
      ) : null}
    </div>
  )
}
