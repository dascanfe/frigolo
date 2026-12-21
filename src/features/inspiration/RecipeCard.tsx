import { Heart } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { ProductGrid } from '@/components/ProductGrid'
import { it as t } from '@/i18n/it'
import type { Piatto } from './mesi'
import { RecipePhoto } from './RecipePhoto'
import { RecipeSteps } from './RecipeSteps'

interface SaveHeartProps {
  nome: string
  saved: boolean
  onToggle: () => void
}

/** Cuore per salvare la ricetta: vuoto se non è salvata, pieno se lo è */
export function SaveHeart({ nome, saved, onToggle }: SaveHeartProps) {
  // il battito solo quando lo tocchi, non per i cuori già pieni all'apertura
  const [battito, setBattito] = useState(false)
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? t.savedRecipes.unsave(nome) : t.savedRecipes.save(nome)}
      title={saved ? t.savedRecipes.unsave(nome) : t.savedRecipes.save(nome)}
      onClick={() => {
        setBattito(!saved)
        onToggle()
      }}
      className="group -my-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full"
    >
      <Heart
        size={24}
        strokeWidth={2}
        aria-hidden="true"
        className={`transition-[transform,color] duration-200 ease-(--ease-organic) group-active:scale-90 ${
          saved ? `fill-current text-accent ${battito ? 'heart-pop' : ''}` : 'text-secondary'
        }`}
      />
    </button>
  )
}

interface RecipeCardProps {
  piatto: Piatto
  /** id della sezione, per arrivarci dalla barra dei piatti o da un link */
  id: string
  /** Riga piccola sopra il nome (es. "Ricetta di dicembre") */
  eyebrow?: string
  saved: boolean
  onToggleSave: () => void
  tiles: ReactNode
}

/** Scheda di un piatto: illustrazione, nome con il cuore, idea, ingredienti e "Come si fa" */
export function RecipeCard({ piatto, id, eyebrow, saved, onToggleSave, tiles }: RecipeCardProps) {
  return (
    <section id={id} className="mb-9 scroll-mt-28">
      <RecipePhoto nome={piatto.nome} />
      {eyebrow && (
        <p className="px-4 text-xs font-bold uppercase tracking-[0.08em] text-secondary">
          {eyebrow}
        </p>
      )}
      <div className="flex items-start gap-2 px-4">
        <h3 className="min-w-0 flex-1 font-display text-lg font-bold leading-tight text-primary">
          {piatto.nome}
        </h3>
        <SaveHeart nome={piatto.nome} saved={saved} onToggle={onToggleSave} />
      </div>
      <p className="px-4 pt-1 pb-4 text-sm text-secondary">{piatto.idea}</p>
      <ProductGrid label={`${t.inspiration.ingredients}: ${piatto.nome}`}>{tiles}</ProductGrid>
      <RecipeSteps nome={piatto.nome} passi={piatto.procedimento} />
    </section>
  )
}
