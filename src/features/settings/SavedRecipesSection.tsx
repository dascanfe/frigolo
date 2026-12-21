import { ChevronRight, Heart } from 'lucide-react'
import { Link } from 'react-router'
import { SectionHeader } from '@/components/SectionHeader'
import { illustrazioneDelPiatto } from '@/features/inspiration/illustrazioni'
import { useSavedRecipes } from '@/features/inspiration/savedRecipes'
import { idRicettaSalvata, trovaRicetta } from '@/features/inspiration/trovaRicetta'
import type { RicettaTrovata } from '@/features/inspiration/trovaRicetta'
import { it as t } from '@/i18n/it'

/** Quante ricette si vedono qui: le altre sono nella pagina "Le tue ricette" */
const ANTEPRIMA = 3

/** "Le tue ricette" nel profilo: le ultime salvate e il link a tutte */
export function SavedRecipesSection({ userId }: { userId: string }) {
  const saved = useSavedRecipes(userId)
  const ricette = (saved.data ?? [])
    .map((r) => trovaRicetta(r.recipe))
    .filter((r): r is RicettaTrovata => r !== null)

  return (
    <>
      <SectionHeader
        title={t.savedRecipes.section}
        count={ricette.length > 0 ? ricette.length : undefined}
        action={
          ricette.length > ANTEPRIMA ? (
            <Link to="/ricette" className="text-sm font-bold text-accent">
              {t.savedRecipes.openAll}
            </Link>
          ) : undefined
        }
      />
      {saved.isPending ? (
        <p className="px-4 text-sm text-secondary">{t.savedRecipes.loading}</p>
      ) : ricette.length === 0 ? (
        <Link
          to="/ispirazioni"
          className="mx-4 flex items-center gap-3 rounded-3xl bg-surface px-4 py-3 ring-1 ring-subtle"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-app text-accent">
            <Heart size={22} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 text-sm text-secondary">{t.savedRecipes.empty}</span>
          <ChevronRight size={18} className="shrink-0 text-secondary" aria-hidden="true" />
        </Link>
      ) : (
        <ul className="mx-4 divide-y divide-subtle rounded-3xl bg-surface ring-1 ring-subtle">
          {ricette.slice(0, ANTEPRIMA).map(({ slug, piatto, mese }) => {
            const foto = illustrazioneDelPiatto(piatto.nome)
            return (
              <li key={slug}>
                <Link
                  to={`/ricette#${idRicettaSalvata(slug)}`}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  {foto ? (
                    <img
                      src={foto}
                      alt=""
                      width={64}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      className="h-12 w-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span aria-hidden="true" className="h-12 w-16 shrink-0 rounded-xl bg-app" />
                  )}
                  <span className="flex min-w-0 flex-1 flex-col leading-tight">
                    <span className="truncate font-bold text-primary">{piatto.nome}</span>
                    <span className="text-xs text-secondary">
                      {t.savedRecipes.fromMonth(mese.nome.toLowerCase())}
                    </span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-secondary" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
