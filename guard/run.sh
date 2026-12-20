
#!/bin/bash

cd "$(dirname "$0")/.." || exit 1

# Run security checks every 10 seconds
while true; do

    # Check for new listening ports
    bash guard/check.sh

    # Check for unexpected file modifications
    bash guard/integrity.sh
    result=$?

    if [ "$result" -eq 1 ]; then
        echo '{"securityAlert":true,"reason":"File integrity violation"}' > data/security.json
    elif [ "$result" -eq 2 ]; then
        echo "Warning: File integrity baseline missing."
    fi

    sleep 10
done
