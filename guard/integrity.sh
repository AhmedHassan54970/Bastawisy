
#!/bin/bash

cd "$(dirname "$0")/.." || exit 1

BASELINE="data/file_baseline.sha256"
ALERTS="data/alerts.log"

# Check whether the baseline exists
if [ ! -f "$BASELINE" ]; then
    echo "File baseline is missing."
    exit 2
fi

# Compare the current file hash with the baseline
if sha256sum --check --status "$BASELINE"; then

    echo "File integrity check passed."
    exit 0

else

    echo "$(date '+%F %T') | SCARED - File integrity violation" |
        tee -a "$ALERTS"

    exit 1

fi

