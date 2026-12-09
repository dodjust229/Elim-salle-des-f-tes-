#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
failures=0
pass(){ printf 'OK   %s\n' "$1"; }
fail(){ printf 'ÉCHEC %s\n' "$1" >&2; failures=$((failures+1)); }

OLD_PHONE_PATTERN='(?<!01)(?<!01[ .()-])(?:\+?229[ .()-]*)?(?:67[ .()-]*67[ .()-]*46[ .()-]*81|66[ .()-]*03[ .()-]*59[ .()-]*53)'
if ! grep -P '' /dev/null >/dev/null 2>&1; then
  fail "grep compatible PCRE (-P) requis"
elif grep -RInP "$OLD_PHONE_PATTERN" . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=.render --exclude='elim-check.sh' --exclude='elim-apply-locales.js'; then
  fail "anciens numéros trouvés dans le dépôt"
else
  pass "aucun ancien numéro trouvé hors script de migration"
fi

if grep -nEi 'watermark|wm-' src/views/partials/head.ejs public/css/styles.css; then
  fail "référence au filigrane encore présente"
else
  pass "aucune référence au filigrane dans head.ejs ou styles.css"
fi

for lang in fr en de es; do
  file="locales/${lang}.json"
  if [[ ! -f "$file" ]]; then fail "$file absent"
  elif node -e 'const fs=require("node:fs");JSON.parse(fs.readFileSync(process.argv[1],"utf8"))' "$file"; then pass "$file : JSON valide"
  else fail "$file : JSON invalide"; fi
done

for file in public/js/main.js public/js/theme-init.js public/js/pro.js; do
  if [[ ! -f "$file" ]]; then fail "$file absent"
  elif node --check "$file"; then pass "$file : syntaxe JavaScript valide"
  else fail "$file : erreur de syntaxe JavaScript"; fi
done

if [[ ! -f public/css/styles.css ]]; then fail "public/css/styles.css absent"
elif node - public/css/styles.css <<'NODE'
const fs=require('node:fs');let css=fs.readFileSync(process.argv[2],'utf8');
css=css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,'');
let depth=0;for(const c of css){if(c==='{')depth++;if(c==='}')depth--;if(depth<0)process.exit(1)}
if(depth!==0)process.exit(1);
NODE
then pass "styles.css : accolades équilibrées"
else fail "styles.css : accolades déséquilibrées"; fi

grep -q '/assets/styles\.css?v=20261205-1' src/views/partials/head.ejs && pass "version CSS présente" || fail "version CSS absente"
grep -q '/assets/theme-init\.js?v=20261205-1' src/views/partials/head.ejs && pass "version theme-init présente" || fail "version theme-init absente"
grep -q '/assets/main\.js?v=20261205-1' src/views/partials/footer.ejs && pass "version main.js présente" || fail "version main.js absente"

if (( failures > 0 )); then printf '\n%d contrôle(s) en échec.\n' "$failures" >&2; exit 1; fi
printf '\nTous les contrôles statiques sont passés.\n'
