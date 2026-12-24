#!/usr/bin/env bash
# Controlla che il Mac sia pronto per provare l'app iOS (Capacitor) di Frigolo.
# Non modifica niente: stampa OK o MANCA per ogni punto, con il comando per sistemarlo.
#
#   bash scripts/ios-check.sh
set -u

ok() { printf '  OK     %s\n' "$1"; }
ko() { printf '  MANCA  %s\n         -> %s\n' "$1" "$2"; PROBLEMI=$((PROBLEMI + 1)); }
PROBLEMI=0

echo "Frigolo, controllo per l'app iOS"
echo

echo "Cartella e branch"
if [ -f capacitor.config.ts ] && [ -d ios/App ]; then
  ok "sei nella cartella di Frigolo, branch $(git branch --show-current)"
else
  ko "non sei nella cartella giusta o nel branch fragola/capacitor" \
    "git fetch origin && git checkout fragola/capacitor"
fi

echo "Node e pnpm"
NODE_V=$(node -v 2>/dev/null | sed 's/^v//')
if [ -n "$NODE_V" ] && [ "$(printf '%s\n22.22.0\n' "$NODE_V" | sort -V | head -1)" = "22.22.0" ]; then
  ok "Node $NODE_V"
else
  ko "Node 22.22 o più recente (trovato: ${NODE_V:-nessuno})" "installa Node 22 LTS da nodejs.org"
fi
if pnpm -v >/dev/null 2>&1; then ok "pnpm $(pnpm -v)"; else
  ko "pnpm" "corepack enable && corepack prepare pnpm@10 --activate"; fi
if [ -d node_modules/@capacitor/ios ]; then ok "dipendenze installate (Capacitor)"; else
  ko "dipendenze di Capacitor" "pnpm install"; fi

echo "Xcode"
DEV_DIR=$(xcode-select -p 2>/dev/null || true)
if [[ "$DEV_DIR" == *Xcode*.app* ]]; then ok "Xcode selezionato ($DEV_DIR)"; else
  ko "Xcode non è quello selezionato (ora: ${DEV_DIR:-nessuno})" \
    "sudo xcode-select -s /Applications/Xcode.app/Contents/Developer"; fi
XV=$(xcodebuild -version 2>/dev/null | head -1)
if [ -n "$XV" ]; then ok "$XV"; else
  ko "xcodebuild non risponde (licenza non accettata?)" \
    "sudo xcodebuild -license accept && xcodebuild -runFirstLaunch"; fi
if xcrun simctl list runtimes 2>/dev/null | grep -q '^iOS'; then
  ok "simulatore iOS: $(xcrun simctl list runtimes | grep '^iOS' | tail -1 | cut -d' ' -f1-2)"
else
  ko "nessun simulatore iOS installato" "xcodebuild -downloadPlatform iOS"; fi

echo "Supabase locale"
if docker info >/dev/null 2>&1; then ok "Docker acceso"; else
  ko "Docker spento o assente" "apri Docker Desktop (o OrbStack) e aspetta che parta"; fi
if command -v supabase >/dev/null 2>&1; then ok "Supabase CLI $(supabase -v 2>/dev/null)"; else
  ko "Supabase CLI" "brew install supabase/tap/supabase"; fi
if supabase status >/dev/null 2>&1; then ok "Supabase locale avviato"; else
  ko "Supabase locale spento" "supabase start"; fi
if [ -f .env.local ] && grep -q '^VITE_SUPABASE_URL=http://127.0.0.1:54321' .env.local; then
  ok ".env.local punta al database locale"
else
  ko ".env.local per il database locale" "vedi i comandi nella guida (passo 4)"; fi

echo
if [ "$PROBLEMI" -eq 0 ]; then
  echo "Tutto pronto: pnpm ios:sync && pnpm exec cap run ios"
else
  echo "Da sistemare: $PROBLEMI. Lancia i comandi indicati e poi di nuovo questo controllo."
fi
