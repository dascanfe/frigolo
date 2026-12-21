import { Heart } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { useHousehold } from '@/features/auth/useHousehold'
import { it as t } from '@/i18n/it'
import { idRicettaSalvata, trovaRicetta } from './trovaRicetta'
import type { RicettaTrovata } from './trovaRicetta'
import { RecipeCard } from './RecipeCard'
import { useProductTiles } from './useProductTiles'
import { useRecipeSaver } from './useRecipeSaver'

/**
 * Le ricette salvate con il cuore, dalla più recente, complete come nelle
 * Ispirazioni: ingredienti da mettere in lista e procedimento. Un tocco sul
 * cuore la toglie.
 */
export function SavedRecipesScreen() {
  const { userId } = useHousehold()
  const { tiles, ingredienti } = useProductTiles()
  const saver = useRecipeSaver(userId)
  const location = useLocation()
  const scrolled = useRef(false)

  const ricette = (saver.saved.data ?? [])
    .map((r) => trovaRicetta(r.recipe))
    .filter((r): r is RicettaTrovata => r !== null)

  // arrivando da un link delle Impostazioni (#ricetta-...) si va alla ricetta, una volta sola
  useEffect(() => {
    if (scrolled.current || !location.hash || ricette.length === 0) return
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!el) return
    scrolled.current = true
    el.scrollIntoView({ block: 'start' })
  }, [location.hash, ricette.length])

  return (
    <main className="flex flex-col pb-10">
      <PageHeader
        title={t.savedRecipes.title}
        subtitle={t.savedRecipes.subtitle}
        backTo="/impostazioni"
        backLabel={t.nav.backToSettings}
      />
      <div className="h-5" aria-hidden="true" />
      {saver.saved.isPending ? (
        <p className="px-4 text-sm text-secondary">{t.savedRecipes.loading}</p>
      ) : ricette.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t.savedRecipes.title}
          description={t.savedRecipes.empty}
          action={
            <Link
              to="/ispirazioni"
              className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-bold text-[color:var(--on-accent)]"
            >
              {t.savedRecipes.emptyCta}
            </Link>
          }
        />
      ) : (
        ricette.map(({ slug, piatto, mese }) => (
          <RecipeCard
            key={slug}
            id={idRicettaSalvata(slug)}
            piatto={piatto}
            eyebrow={t.savedRecipes.fromMonth(mese.nome.toLowerCase())}
            saved
            onToggleSave={() => saver.toggle(slug)}
            tiles={tiles(ingredienti(piatto))}
          />
        ))
      )}
      {saver.sheet}
    </main>
  )
}
