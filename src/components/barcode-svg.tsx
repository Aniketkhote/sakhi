interface BarcodeSvgProps {
  value: string
  className?: string
  height?: number
}

export function BarcodeSvg({ value, className, height = 64 }: BarcodeSvgProps) {
  // Deterministic bar widths based on character codes for realistic demo preview
  const bars: { x: number; width: number }[] = []
  let x = 8

  const addBar = (w: number, gap: number) => {
    bars.push({ x, width: w })
    x += w + gap
  }

  // Start guard
  addBar(2, 2)
  addBar(2, 4)

  const digits = value.replace(/\D/g, "") || "8901234500101"
  for (let i = 0; i < digits.length; i++) {
    const d = Number(digits[i])
    const w1 = (d % 3) + 1
    const g1 = ((d + 1) % 3) + 1.5
    const w2 = ((d * 2) % 3) + 1
    const g2 = ((d + 2) % 2) + 1.5
    addBar(w1, g1)
    addBar(w2, g2)
    if (i === 5) {
      // Center guard
      x += 2
      addBar(1.5, 2)
      addBar(1.5, 4)
    }
  }

  // End guard
  addBar(2, 2)
  addBar(2, 4)

  const totalWidth = x + 4

  return (
    <div className={className}>
      <svg
        viewBox={`0 0 ${totalWidth} ${height + 20}`}
        className="h-auto w-full bg-white text-zinc-950"
        role="img"
        aria-label={`Barcode ${value}`}
      >
        <rect x="0" y="0" width={totalWidth} height={height + 20} fill="#ffffff" />
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={4}
            width={bar.width}
            height={height}
            fill="#09090b"
          />
        ))}
        <text
          x={totalWidth / 2}
          y={height + 16}
          textAnchor="middle"
          fontSize="11"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          letterSpacing="2"
          fill="#18181b"
        >
          {value}
        </text>
      </svg>
    </div>
  )
}
