import { useCallback, useEffect, useState } from 'react'
import { configureSound } from '../utils/sound.js'

const SETTINGS_KEY = 'concentracion:settings:v1'

function defaultSettings() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return {
    soundEnabled: true,
    volume: 0.7,
    reducedMotion: Boolean(prefersReduced),
    cardCount: 40,
  }
}

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY)
    if (!raw) return defaultSettings()
    const parsed = JSON.parse(raw)
    const defaults = defaultSettings()
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return defaults
    }
    return {
      ...defaults,
      ...parsed,
      cardCount: parsed.cardCount === 30 || parsed.cardCount === 40
        ? parsed.cardCount
        : defaults.cardCount,
    }
  } catch {
    return defaultSettings()
  }
}

/**
 * Preferencias del jugador persistidas en localStorage.
 * También sincroniza la configuración del motor de sonido y el atributo
 * `data-motion` del documento (para que el ajuste de animaciones funcione
 * aunque el sistema operativo no tenga movimiento reducido).
 */
export function useSettings() {
  const [settings, setSettings] = useState(loadSettings)

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    } catch {
      /* almacenamiento no disponible */
    }

    configureSound({
      enabled: settings.soundEnabled,
      volume: settings.volume,
    })

    if (typeof document !== 'undefined') {
      document.documentElement.dataset.motion = settings.reducedMotion
        ? 'reduced'
        : 'full'
    }
  }, [settings])

  const updateSettings = useCallback((patch) => {
    setSettings((previous) => ({ ...previous, ...patch }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(defaultSettings())
  }, [])

  return { settings, updateSettings, resetSettings }
}
