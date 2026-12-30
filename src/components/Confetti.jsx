import { useMemo } from 'react'

const COLORS = [
  '#FFD166',
  '#F4C542',
  '#E5A91A',
  '#FFF0A6',
  '#D18B00',
]

/**
 * Celebración ligera con piezas generadas una sola vez.
 * Las animaciones son exclusivamente de transform/opacity.
 * Se oculta por CSS cuando el usuario tiene movimiento reducido.
 */
export default function Confetti({ count = 72 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const size = 7 + Math.random() * 8
        return {
          id: index,
          left: Math.random() * 100,
          delay: -Math.random() * 7,
          duration: 4.2 + Math.random() * 4.5,
          size,
          height: size * (Math.random() > 0.55 ? 1 : 1.7),
          color: COLORS[index % COLORS.length],
          drift: Math.random() * 180 - 90,
          round: Math.random() > 0.65,
        }
      }),
    [count],
  )

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti__piece"
          style={{
            left: `${piece.left}%`,
            width: `${piece.size}px`,
            height: `${piece.height}px`,
            backgroundColor: piece.color,
            borderRadius: piece.round ? '50%' : '2px',
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            '--confetti-drift': `${piece.drift}px`,
          }}
        />
      ))}
    </div>
  )
}
