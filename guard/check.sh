
#!/bin/bash

cd "$(dirname "$0")/.." || exit 1

mkdir -p data

BASELINE="data/ports_baseline.txt"
CURRENT="data/ports_current.txt"
ALERTS="data/alerts.log"
STATUS="data/security.json"

# Collect current listening ports
ss -H -tuln | awk '{print $1, $5}' | sort -u > "$CURRENT"

# Create the initial security baseline
if [ ! -f "$BASELINE" ]; then
    cp "$CURRENT" "$BASELINE"
    echo "Initial port baseline created."
fi

# Identify new listening ports
NEW_PORTS=$(comm -13 "$BASELINE" "$CURRENT")

# Generate security alerts
if [ -n "$NEW_PORTS" ]; then

    echo "$(date '+%F %T') | SCARED - New listening port detected" |
        tee -a "$ALERTS"

    echo "$NEW_PORTS"

    echo '{"securityAlert":true,"reason":"New listening port detected"}' > "$STATUS"

else

    echo "No new listening ports detected."

    echo '{"securityAlert":false,"reason":"System is secure"}' > "$STATUS"

fi
