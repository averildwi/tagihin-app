interface TabOption<T extends string> {
  value: T
  label: string
  count?: number
}

interface AnimatedTabsProps<T extends string> {
  options: TabOption<T>[]
  value: T
  onChange: (value: T) => void
  ariaLabel?: string
}

/**
 * Segmented control / pill tabs ringan untuk memfilter tampilan tanpa reload.
 */
export default function AnimatedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = 'Filter',
}: AnimatedTabsProps<T>) {
  return (
    <div className="ui-tabs" role="tablist" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`ui-tab${active ? ' is-active' : ''}`}
            onClick={() => onChange(opt.value)}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && <span className="ui-tab-count">{opt.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
