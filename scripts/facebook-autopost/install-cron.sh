#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
LOG_FILE="$SCRIPT_DIR/state/cron.log"
NODE_BIN="$(command -v node || true)"
CRON_TAG="# CELL_CITY_FACEBOOK_AUTOPOST_9H"

if [[ -z "$NODE_BIN" ]]; then
  echo "[ERRO] Node.js não encontrado no PATH."
  exit 1
fi

mkdir -p "$SCRIPT_DIR/state"

case "${1:-install}" in
  --status|status)
    echo "=== Status do Cron (Cell City Facebook Autopost) ==="
    crontab -l 2>/dev/null | grep -F "$CRON_TAG" || echo "Nenhum agendamento ativo."
    exit 0
    ;;
  --remove|remove)
    (crontab -l 2>/dev/null | grep -vF "$CRON_TAG") | crontab - || true
    echo "[OK] Agendamento diário das 9h removido do crontab."
    exit 0
    ;;
  install|--install)
    CRON_LINE="0 9 * * * cd \"$REPO_ROOT\" && \"$NODE_BIN\" \"$SCRIPT_DIR/index.mjs\" >> \"$LOG_FILE\" 2>&1 $CRON_TAG"
    (crontab -l 2>/dev/null | grep -vF "$CRON_TAG"; echo "$CRON_LINE") | crontab -
    echo "[OK] Automação instalada para rodar todo dia às 09:00!"
    echo "Linha instalada:"
    echo "  $CRON_LINE"
    echo "Logs: $LOG_FILE"
    ;;
  *)
    echo "Uso: $0 [install|--status|--remove]"
    exit 1
    ;;
esac
