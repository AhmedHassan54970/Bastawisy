#!/bin/bash

cd "$(dirname "$0")/.." || exit 1

mkdir -p data

HISTORY="data/security_history.csv"
STATUS="data/security.json"

# Create the security history CSV header
if [ ! -s "$HISTORY" ]; then
    echo "timestamp,status" > "$HISTORY"
fi

# Run security checks every 10 seconds
while true; do

    # Remove previous status to avoid using outdated results
    rm -f "$STATUS"

    # Check for new listening ports
    bash guard/check.sh
    port_result=$?

    # Check for unexpected file modifications
    bash guard/integrity.sh
    result=$?

    # Default status when monitoring is incomplete
    security_status="unknown"

    # Handle file integrity violations
    if [ "$result" -eq 1 ]; then

        echo '{"securityAlert":true,"reason":"File integrity violation"}' > "$STATUS"

        security_status="alert"

    elif [ "$port_result" -eq 0 ] &&
         grep -q '"securityAlert":true' "$STATUS" 2>/dev/null; then

        security_status="alert"

    elif [ "$result" -eq 2 ]; then

        echo "Warning: File integrity baseline missing."

    elif [ "$result" -eq 0 ] &&
         [ "$port_result" -eq 0 ] &&
         grep -q '"securityAlert":false' "$STATUS" 2>/dev/null; then

        security_status="secure"

    fi

    # Record the security result with a Unix timestamp
    echo "$(date +%s),$security_status" >> "$HISTORY"

    sleep 10

done


