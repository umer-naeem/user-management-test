interface SpinnerProps {
  size?: 'sm' | 'md'
  /** Accessible label; pass '' when the spinner sits inside a labelled control. */
  label?: string
}

export function Spinner({ size = 'md', label = 'Loading' }: SpinnerProps) {
  return (
    <span
      className={`spinner spinner--${size}`}
      role={label ? 'status' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    />
  )
}
