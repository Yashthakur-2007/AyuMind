
import { useEffect, useState } from 'react'

export default function AnimatedNumber({
  value = 0,
  duration = 1400,
  format,
}) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const target = Number(value) || 0
    let frameId
    let startTime

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      )

      const eased = 1 - Math.pow(1 - progress, 4)

      setCount(target * eased)

      if (progress < 1) {
        frameId = requestAnimationFrame(animate)
      }
    }

    setCount(0)
    frameId = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(frameId)
  }, [value, duration])

  return (
    <span className="tabular-nums">
      {format
        ? format(count)
        : Math.round(count).toLocaleString('en-IN')}
    </span>
  )
}
