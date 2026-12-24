import { ChefHat, ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { it as t } from '@/i18n/it'
import { recordRecipe } from '@/lib/telemetry'
import { slugPiatto } from './illustrazioni'

/** Spazio unificatore tra numero e unità ("500 g", "180 °C"): non vanno a capo separati */
function tieneUnita(testo: string) {
  return testo.replace(/(\d) (?=(?:g|kg|ml|cm|mm|°C)(?![\p{L}]))/gu, '$1 ')
}

interface RecipeStepsProps {
  /** Nome del piatto: dà contesto al bottone per chi usa lo screen reader */
  nome: string
  passi: string[]
}

function Passo({ numero, testo, corto }: { numero: number; testo: string; corto?: boolean }) {
  return (
    <li className="flex gap-3">
      <span
        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-black text-[color:var(--on-accent)]"
        aria-hidden="true"
      >
        {numero}
      </span>
      <p
        className={`min-w-0 flex-1 text-sm leading-relaxed text-primary ${corto ? 'line-clamp-2' : ''}`}
      >
        {tieneUnita(testo)}
      </p>
    </li>
  )
}

/**
 * "Come si fa": una scheda sotto gli ingredienti con l'inizio del primo passo
 * e il pulsante "Leggi tutti i N passi", così si vede che la ricetta c'è.
 * Aperta mostra tutti i passi: quelli dopo il primo stanno in un pannello che
 * resta nel DOM e si apre in altezza con grid-template-rows (stesso ritmo
 * morbido dell'app); da chiuso è `visibility: hidden`, quindi fuori dal focus
 * e dallo screen reader. I testi arrivano da mesi.ts: funziona anche offline.
 */
export function RecipeSteps({ nome, passi }: RecipeStepsProps) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const [primo, ...altri] = passi
  if (primo === undefined) return null

  return (
    <div className="px-4 pt-4">
      <div className="rounded-2xl bg-surface p-4 ring-1 ring-subtle">
        <h4 className="flex items-center gap-2 font-display text-lg font-bold text-primary">
          <ChefHat size={20} strokeWidth={2.25} className="text-accent" aria-hidden="true" />
          {t.inspiration.howTo}
        </h4>
        <p className="pt-0.5 pb-3 text-xs font-bold tracking-[0.08em] text-secondary uppercase">
          {t.inspiration.servings}
        </p>

        {/* role="list": con list-style none Safari toglierebbe la semantica di elenco */}
        <ol role="list" className="flex flex-col gap-3">
          <Passo numero={1} testo={primo} corto={!open} />
        </ol>

        {altri.length > 0 && (
          <>
            <div id={panelId} className="recipe-steps" data-open={open}>
              <div className="recipe-steps-inner">
                <ol role="list" start={2} className="flex flex-col gap-3 pt-3">
                  {altri.map((passo, i) => (
                    <Passo key={i} numero={i + 2} testo={passo} />
                  ))}
                </ol>
              </div>
            </div>

            <button
              type="button"
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-1 rounded-full bg-accent/10 px-4 text-sm font-black text-primary active:bg-accent/20"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => {
                // metriche anonime: solo l'apertura, con lo slug del piatto
                if (!open) recordRecipe(slugPiatto(nome))
                setOpen(!open)
              }}
            >
              {open ? t.inspiration.howToLess : t.inspiration.howToMore(passi.length)}
              <span className="sr-only">: {nome}</span>
              <ChevronDown
                size={18}
                strokeWidth={2.5}
                className="transition-transform duration-200"
                style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
                aria-hidden="true"
              />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
