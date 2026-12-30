import Confetti from './Confetti.jsx'

export default function VictoryScreen({ open }) {
  if (!open) return null

  return (
    <div
      className="overlay overlay--victory"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <Confetti count={100} />
      <h2 className="victory-title">
        ¡Felicidades a todos! Han alcanzado el reto.
      </h2>
    </div>
  )
}
