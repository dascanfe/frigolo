import { useLayoutEffect, useRef } from 'react'
import { illustrazioneDelPiatto, slugPiatto } from './illustrazioni'

interface DishStripProps {
  /** Nomi dei piatti del mese, nell'ordine della pagina */
  nomi: readonly string[]
  /** Slug del piatto che si sta guardando (null = ancora sopra le idee) */
  attivo: string | null
  onSelect: (slug: string) => void
  /** Nome accessibile della barra */
  label: string
  /** Classi della riga che scorre (margini laterali) */
  rowClassName?: string
}

/**
 * Schede dei piatti del mese che scorrono in orizzontale: illustrazione
 * piccola a sinistra, nome a destra. La scheda del piatto che si sta
 * guardando è evidenziata e la riga la porta in vista da sola.
 */
export function DishStrip({
  nomi,
  attivo,
  onSelect,
  label,
  rowClassName = 'px-4',
}: DishStripProps) {
  const rowRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const row = rowRef.current
    const active = row?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!row || !active) return
    // scorre solo la riga (scrollIntoView muoverebbe anche la pagina)
    const target = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row.scrollTo({ left: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' })
  }, [attivo])

  return (
    <nav aria-label={label}>
      <div
        ref={rowRef}
        className={`scrollbar-none flex gap-2 overflow-x-auto py-2 transition-[padding] duration-300 ease-(--ease-organic) ${rowClassName}`}
      >
        {nomi.map((nome) => {
          const slug = slugPiatto(nome)
          const foto = illustrazioneDelPiatto(nome)
          const corrente = attivo === slug
          return (
            <button
              key={slug}
              type="button"
              aria-current={corrente}
              onClick={() => onSelect(slug)}
              className={`flex min-h-13 w-39 shrink-0 items-center gap-2 rounded-2xl border-2 py-1.5 pr-2.5 pl-1.5 text-left transition-colors duration-200 ${
                corrente ? 'border-accent bg-surface' : 'border-subtle bg-surface'
              }`}
            >
              {foto ? (
                <img
                  src={foto}
                  alt=""
                  width={52}
                  height={39}
                  loading="lazy"
                  decoding="async"
                  className="h-[39px] w-[52px] shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span aria-hidden="true" className="h-[39px] w-[52px] shrink-0 rounded-lg bg-app" />
              )}
              <span
                className={`line-clamp-2 text-[13px] leading-tight font-bold ${corrente ? 'text-accent' : 'text-primary'}`}
              >
                {nome}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
