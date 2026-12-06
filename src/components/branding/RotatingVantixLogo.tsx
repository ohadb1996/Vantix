import { motion } from 'framer-motion'
import { APP_DISPLAY_NAME } from '../../constants/app'

const LOGO_SIZE_CLASS = {
  hero: 'w-56 sm:w-72',
  compact: 'w-44 sm:w-40 md:w-32',
} as const

/** Combined lockup used by auth / legacy hero (V + wordmark in one file). */
const COMBINED_LOCKUP = {
  light: '/assets/logo-white.jpeg',
  dark: '/assets/logo-dark.png',
} as const

/**
 * Crops from the highest-res original lockup (`/assets/logo-white.jpeg`, same
 * artwork as `vantix-logo-white-v1.webp`) with a true transparent background.
 * The V is 344×326; the geometric wordmark is 768×144.
 */
const LANDING_V_MARK = '/assets/landing/vantix-v-mark.png'
const LANDING_WORDMARK = '/assets/landing/vantix-wordmark.png'
/** Tight V width / wordmark width in the original lockup (328 / 751). */
const LANDING_V_WIDTH = '43.7%'

type RotatingVantixLogoProps = {
  className?: string
  variant?: keyof typeof LOGO_SIZE_CLASS
  /**
   * Spin only the V symbol (same rotateY animation as MainNav / auth).
   * The original VANTIX wordmark underneath stays static.
   */
  staticWordmark?: boolean
  /**
   * Put the lockup on a white panel, like the partners asset `/assets/logo-white.jpeg`.
   * The wordmark stays black (no dark:invert) so it does not vanish on the white ground.
   */
  whiteBackground?: boolean
  alt?: string
}

const rotateTransition = { repeat: Infinity, duration: 6, ease: 'linear' as const }

/** לוגו Vantix מסתובב — אותה לוגיקה כמו בעמוד הבית. */
export function RotatingVantixLogo({
  className = '',
  variant = 'hero',
  staticWordmark = false,
  whiteBackground = false,
  alt,
}: RotatingVantixLogoProps) {
  const logoImgClass = LOGO_SIZE_CLASS[variant]
  const label = alt ?? APP_DISPLAY_NAME
  const panelClass = whiteBackground
    ? 'rounded-2xl bg-white p-4 sm:p-5'
    : 'bg-transparent'

  if (staticWordmark) {
    return (
      <div
        className={`flex w-full flex-col items-center ${panelClass} ${className}`}
        style={{ perspective: '1000px' }}
        role="img"
        aria-label={label}
      >
        <motion.div
          className="flex w-full items-center justify-center bg-transparent"
          style={{ transformStyle: 'preserve-3d' }}
          animate={{ rotateY: 360 }}
          transition={rotateTransition}
        >
          <img
            src={LANDING_V_MARK}
            alt=""
            className="h-auto bg-transparent object-contain"
            style={{ width: LANDING_V_WIDTH }}
            draggable={false}
          />
        </motion.div>
        <img
          src={LANDING_WORDMARK}
          alt=""
          aria-hidden="true"
          className={
            whiteBackground
              ? 'mt-3 h-auto w-full bg-transparent object-contain sm:mt-4'
              : 'mt-3 h-auto w-full bg-transparent object-contain sm:mt-4 dark:invert'
          }
          draggable={false}
        />
      </div>
    )
  }

  return (
    <div className={`flex flex-col items-center ${className}`} style={{ perspective: '1000px' }}>
      <motion.div
        className="flex flex-col items-center"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: 360 }}
        transition={rotateTransition}
      >
        <img
          src={COMBINED_LOCKUP.light}
          alt={label}
          className={`${logoImgClass} rounded-2xl object-contain dark:hidden`}
          draggable={false}
        />
        <img
          src={COMBINED_LOCKUP.dark}
          alt={label}
          className={`hidden ${logoImgClass} rounded-2xl object-contain dark:block`}
          draggable={false}
        />
      </motion.div>
    </div>
  )
}
