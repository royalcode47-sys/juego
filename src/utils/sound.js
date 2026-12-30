/**
 * Motor de sonido sintetizado con WebAudio.
 *
 * No requiere archivos de audio: los efectos se generan en tiempo real,
 * lo que mantiene el proyecto portable. Si en el futuro se prefieren
 * sonidos grabados, este módulo puede reemplazarse por un reproductor de
 * archivos sin tocar los componentes.
 */

let audioContext = null

let soundConfig = {
  enabled: true,
  volume: 0.7,
}

/**
 * Actualiza la configuración global de sonido.
 * @param {{ enabled?: boolean, volume?: number }} patch
 */
export function configureSound(patch = {}) {
  soundConfig = { ...soundConfig, ...patch }
}

function getContext() {
  if (typeof window === 'undefined') return null
  const AudioCtor = window.AudioContext || window.webkitAudioContext
  if (!AudioCtor) return null
  try {
    if (!audioContext) audioContext = new AudioCtor()
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {})
    }
    return audioContext
  } catch {
    return null
  }
}

/**
 * Reproduce un tono con envolvente suave.
 * @param {object} options
 */
function playTone({
  frequency = 440,
  at = 0,
  duration = 0.15,
  type = 'sine',
  peak = 0.15,
} = {}) {
  if (!soundConfig.enabled) return
  const ctx = getContext()
  if (!ctx) return

  try {
    const start = ctx.currentTime + at
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()

    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)

    const volume = Math.max(0, Math.min(1, soundConfig.volume))
    const target = Math.max(0.0001, peak * volume)

    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(target, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.05)
  } catch {
    /* El audio es progresivo: si falla, el juego continúa en silencio. */
  }
}

export const sounds = {
  /** Giro de carta. */
  flip() {
    playTone({ frequency: 520, duration: 0.09, type: 'triangle', peak: 0.1 })
    playTone({ frequency: 720, at: 0.035, duration: 0.07, type: 'triangle', peak: 0.05 })
  },
  /** Clic de interfaz. */
  click() {
    playTone({ frequency: 640, duration: 0.055, type: 'sine', peak: 0.08 })
  },
  /** Pareja correcta. */
  match() {
    playTone({ frequency: 659.25, duration: 0.16, peak: 0.14 })
    playTone({ frequency: 987.77, at: 0.09, duration: 0.24, peak: 0.14 })
  },
  /** Pareja incorrecta. */
  mismatch() {
    playTone({ frequency: 233.08, duration: 0.18, peak: 0.1 })
    playTone({ frequency: 174.61, at: 0.12, duration: 0.3, peak: 0.1 })
  },
  /** Pausa / reanudación. */
  pause() {
    playTone({ frequency: 440, duration: 0.08, peak: 0.07 })
  },
  /** Victoria: arpegio ascendente. */
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((frequency, index) => {
      playTone({ frequency, at: index * 0.13, duration: 0.24, peak: 0.15 })
    })
    playTone({ frequency: 1318.51, at: 0.56, duration: 0.55, peak: 0.13 })
  },
}
