import { useRef, useState, useId, useLayoutEffect, type KeyboardEvent } from 'react'
import './choice.css'
type Value = string | number
type Option<T extends Value> = readonly [T, string]
type Props<T extends Value> = {
  label: string
  value: T
  options: readonly Option<T>[]
  change: (value: T) => void
  name?: string
}
export function Choice<T extends Value>({ label, value, options, change, name }: Props<T>) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [open, show] = useState(false)
  const selected = options.findIndex(([v]) => v === value)
  const [active, highlight] = useState(selected)
  const search = useRef({ time: 0, letters: '' })
  const close = () => {
    list.current?.hidePopover()
    show(false)
  }
  const expand = () => {
    highlight(selected)
    list.current!.showPopover()
    show(true)
  }
  const choose = (i: number) => {
    change(options[i][0])
    close()
    trigger.current!.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    const node = list.current!
    const sync = () => show(node.matches(':popover-open'))
    node.addEventListener('toggle', sync)
    return () => node.removeEventListener('toggle', sync)
  }, [])
  useLayoutEffect(() => {
    if (!open) return
    const menu = list.current!,
      button = trigger.current!
    const place = () => {
      const rect = button.getBoundingClientRect()
      const gap = 8,
        space = innerHeight - rect.bottom - 16
      const width = Math.min(innerWidth - 24, Math.max(rect.width, 225))
      menu.style.width = width + 'px'
      const height = Math.min(menu.scrollHeight + 2, 308)
      const above = space < height && rect.top > space
      const available = above ? rect.top - 16 : space
      menu.style.maxHeight = Math.min(308, Math.max(0, available)) + 'px'
      menu.style.left = Math.min(innerWidth - width - 12, Math.max(12, rect.left)) + 'px'
      menu.style.top = (above ? rect.top - menu.offsetHeight - gap : rect.bottom + gap) + 'px'
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open])
  useLayoutEffect(() => {
    if (!open) return
    const menu = list.current!,
      item = menu.children[active] as HTMLElement
    if (item.offsetTop < menu.scrollTop) menu.scrollTop = item.offsetTop
    else if (item.offsetTop + item.offsetHeight > menu.clientHeight + menu.scrollTop)
      menu.scrollTop = item.offsetTop + item.offsetHeight - menu.clientHeight
  }, [active, open])
  function key(event: KeyboardEvent<HTMLButtonElement>) {
    const k = event.key
    if (k === 'Tab') {
      if (open) close()
      return
    }
    if (k === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      close()
      return
    }
    if (k === 'Enter' || k === ' ') {
      event.preventDefault()
      if (open) choose(active)
      else expand()
      return
    }
    let i = active
    if (k === 'ArrowDown' || k === 'ArrowUp')
      i = open
        ? (active + (k === 'ArrowDown' ? 1 : -1) + options.length) % options.length
        : selected
    else if (k === 'Home') i = 0
    else if (k === 'End') i = options.length - 1
    else if (k.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = performance.now()
      search.current = {
        time: now,
        letters: (now - search.current.time < 650 ? search.current.letters : '') + k.toLowerCase(),
      }
      const match = options.findIndex(([, text]) =>
        text.toLowerCase().startsWith(search.current.letters),
      )
      if (match < 0) return
      i = match
    } else return
    event.preventDefault()
    if (!open) expand()
    highlight(i)
  }
  return (
    <div className="choice">
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        ref={trigger}
        className="choice-trigger"
        role="combobox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        aria-activedescendant={open ? id + '-' + active : undefined}
        onClick={() => (open ? close() : expand())}
        onKeyDown={key}
      >
        <span>
          <small>{label}</small>
          {options[selected][1]}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.4"
          aria-hidden
        >
          <path d="m3 6 5 5 5-5" />
        </svg>
      </button>
      <div
        className="choices"
        id={id}
        ref={list}
        popover="auto"
        role="listbox"
        aria-label={label}
        data-lenis-prevent=""
      >
        {options.map(([v, text], i) => (
          <div
            role="option"
            id={id + '-' + i}
            key={v}
            aria-selected={selected === i}
            data-active={i === active}
            onPointerMove={() => highlight(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(i)}
          >
            {text}
            {selected === i && (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden
              >
                <path d="m2 8 4 4 8-8" />
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
