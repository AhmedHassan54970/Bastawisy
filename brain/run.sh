
#!/bin/bash

cd "$(dirname "$0")/.." || exit 1

# Generate a new prediction every 30 seconds
while true; do
    echo "Prediction time: $(date)"

    bash brain/predict.sh

    sleep 30
done
