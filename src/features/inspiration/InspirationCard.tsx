import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { it as t } from '@/i18n/it'
import { illustrazioneDelPiatto } from './illustrazioni'
import { piattoDelGiorno } from './piattoDelGiorno'

const MASCOTTE = '/mascot-happy.webp'

/**
 * Porta alle Ispirazioni dalla lista, con un piatto del mese diverso ogni
 * giorno. Senza rete, se l'illustrazione non è in cache, c'è la mascotte.
 */
export function InspirationCard() {
  const [piatto] = useState(() => piattoDelGiorno(new Date()))
  const [rotta, setRotta] = useState(false)
  if (!piatto) return null
  const foto = rotta ? null : illustrazioneDelPiatto(piatto.nome)

  return (
    <Link
      to="/ispirazioni"
      className="inspiration-card mx-4 mt-6 flex min-h-[104px] items-center gap-3 overflow-hidden rounded-3xl py-3 pr-3 pl-5 text-left ring-1 ring-subtle"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-display text-xl leading-tight font-bold text-primary">
          {t.inspiration.ctaTitle}
        </span>
        <span className="text-sm leading-snug text-secondary">
          {t.inspiration.ctaSubtitle(piatto.nome, piatto.altri, piatto.mese)}
        </span>
      </span>
      {foto ? (
        <img
          src={foto}
          alt=""
          width={104}
          height={78}
          decoding="async"
          onError={() => setRotta(true)}
          className="h-[78px] w-[104px] shrink-0 rounded-2xl bg-[#f5ece1] object-cover"
          draggable={false}
        />
      ) : (
        <img
          src={MASCOTTE}
          alt=""
          width={72}
          height={72}
          className="size-[72px] shrink-0 object-contain"
          draggable={false}
        />
      )}
      <ChevronRight
        size={22}
        strokeWidth={2.5}
        className="shrink-0 text-accent"
        aria-hidden="true"
      />
    </Link>
  )
}
