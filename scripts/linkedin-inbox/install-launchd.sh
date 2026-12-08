#!/bin/bash
# Installs two per-user launchd agents for the LinkedIn inbox routine:
#   ai.omilos.linkedin-inbox.cycle  run-cycle.mjs daily at 09:00 and 18:00
#   ai.omilos.linkedin-inbox.ui     approve-server.mjs, always on, 127.0.0.1:4777
# Usage: ./install-launchd.sh            install / reinstall
#        ./install-launchd.sh uninstall  remove both agents
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
NODE="$(command -v node)"
AGENTS="$HOME/Library/LaunchAgents"
LOGS="$HOME/Library/Logs/linkedin-inbox"
DOMAIN="gui/$(id -u)"

for label in cycle ui; do
  launchctl bootout "$DOMAIN/ai.omilos.linkedin-inbox.$label" 2>/dev/null || true
  rm -f "$AGENTS/ai.omilos.linkedin-inbox.$label.plist"
done
if [[ "${1:-}" == "uninstall" ]]; then
  echo "Removed LinkedIn inbox agents."
  exit 0
fi

mkdir -p "$AGENTS" "$LOGS"

write_plist() { # label script schedule-xml
  cat > "$AGENTS/ai.omilos.linkedin-inbox.$1.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>ai.omilos.linkedin-inbox.$1</string>
  <key>ProgramArguments</key>
  <array><string>$NODE</string><string>$DIR/$2</string></array>
  <key>WorkingDirectory</key><string>$DIR</string>
$3
  <key>StandardOutPath</key><string>$LOGS/$1.out</string>
  <key>StandardErrorPath</key><string>$LOGS/$1.err</string>
</dict>
</plist>
EOF
}

write_plist cycle run-cycle.mjs '  <key>StartCalendarInterval</key>
  <array>
    <dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>0</integer></dict>
    <dict><key>Hour</key><integer>18</integer><key>Minute</key><integer>0</integer></dict>
  </array>'
write_plist ui approve-server.mjs '  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>'

for label in cycle ui; do
  launchctl bootstrap "$DOMAIN" "$AGENTS/ai.omilos.linkedin-inbox.$label.plist"
done
echo "Installed. Approvals: http://127.0.0.1:4777  Logs: $LOGS"
