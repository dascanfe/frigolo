import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export interface SavedRecipe {
  /** Slug del piatto (es. "tortellini-in-brodo") */
  recipe: string
  saved_at: string
}

export function savedRecipesKey(userId: string) {
  return ['saved-recipes', userId] as const
}

/** Ricette salvate dall'utente, dalla più recente */
export function useSavedRecipes(userId: string) {
  return useQuery({
    queryKey: savedRecipesKey(userId),
    queryFn: async (): Promise<SavedRecipe[]> => {
      const { data, error } = await supabase
        .from('saved_recipes')
        .select('recipe, saved_at')
        .order('saved_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

/** Salva o toglie una ricetta, aggiornando subito l'elenco (e rimettendolo com'era se fallisce) */
export function useToggleSavedRecipe(userId: string) {
  const queryClient = useQueryClient()
  const key = savedRecipesKey(userId)
  return useMutation({
    mutationFn: async ({ slug, save }: { slug: string; save: boolean }) => {
      if (save) {
        const { error } = await supabase.from('saved_recipes').insert({ recipe: slug })
        // già salvata (doppio tocco o altro telefono): va bene così
        if (error && error.code !== '23505') throw error
      } else {
        const { error } = await supabase.from('saved_recipes').delete().eq('recipe', slug)
        if (error) throw error
      }
    },
    onMutate: async ({ slug, save }) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<SavedRecipe[]>(key)
      queryClient.setQueryData<SavedRecipe[]>(key, (old = []) =>
        save
          ? [
              { recipe: slug, saved_at: new Date().toISOString() },
              ...old.filter((r) => r.recipe !== slug),
            ]
          : old.filter((r) => r.recipe !== slug),
      )
      return { previous }
    },
    onError: (_error, _vars, context) => {
      queryClient.setQueryData(key, context?.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

const TIP_PREFIX = 'frigolo:saved-recipes-tip:'

/** Il popup "dove la ritrovi" si mostra una volta sola per account su questo dispositivo */
export function tipGiaVisto(userId: string): boolean {
  try {
    return window.localStorage.getItem(TIP_PREFIX + userId) === '1'
  } catch {
    return false
  }
}

export function segnaTipVisto(userId: string) {
  try {
    window.localStorage.setItem(TIP_PREFIX + userId, '1')
  } catch {
    // storage non disponibile: al peggio il popup torna una volta
  }
}
