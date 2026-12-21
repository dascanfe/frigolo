import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { BottomSheet } from '@/components/BottomSheet'
import { Button } from '@/components/Button'
import { it as t } from '@/i18n/it'
import { toast } from '@/lib/toast'
import { segnaTipVisto, tipGiaVisto, useSavedRecipes, useToggleSavedRecipe } from './savedRecipes'

/**
 * Salvataggio delle ricette con il cuore. Al primo salvataggio (nessuna ricetta
 * salvata finora e popup mai visto su questo dispositivo) si apre un pannello
 * che dice dove ritrovarla. Ritorna anche il pannello, da mettere nella pagina.
 */
export function useRecipeSaver(userId: string) {
  const saved = useSavedRecipes(userId)
  const mutation = useToggleSavedRecipe(userId)
  const navigate = useNavigate()
  const [tipOpen, setTipOpen] = useState(false)

  const savedSlugs = useMemo(() => new Set((saved.data ?? []).map((r) => r.recipe)), [saved.data])

  function toggle(slug: string) {
    const save = !savedSlugs.has(slug)
    const prima = save && saved.isSuccess && saved.data.length === 0 && !tipGiaVisto(userId)
    mutation.mutate(
      { slug, save },
      {
        onSuccess: () => {
          if (!prima) return
          segnaTipVisto(userId)
          setTipOpen(true)
        },
        onError: () => toast(t.savedRecipes.failed, 'error'),
      },
    )
  }

  const sheet = (
    <BottomSheet open={tipOpen} onClose={() => setTipOpen(false)} title={t.savedRecipes.firstTitle}>
      <div className="flex flex-col items-center gap-4 pb-2 text-center">
        <img src="/mascot-happy.webp" alt="" width={96} height={96} className="size-24" />
        <p className="text-primary">{t.savedRecipes.firstText}</p>
        <div className="flex w-full flex-col gap-2">
          <Button
            fullWidth
            onClick={() => {
              setTipOpen(false)
              void navigate('/ricette')
            }}
          >
            {t.savedRecipes.firstGo}
          </Button>
          <Button fullWidth variant="ghost" onClick={() => setTipOpen(false)}>
            {t.savedRecipes.firstOk}
          </Button>
        </div>
      </div>
    </BottomSheet>
  )

  return { savedSlugs, saved, toggle, sheet }
}
