#!/bin/bash

# Move to the project directory
cd "$(dirname "$0")" || exit 1
mkdir -p data

# Check whether port 8080 is already occupied
if ss -H -ltn 'sport = :8080' | grep -q .; then
    echo "Error: Port 8080 is already in use."
    exit 1
fi

# Create the security baseline on first startup
if [ ! -f data/file_baseline.sha256 ]; then
    sha256sum guard/protected.conf > data/file_baseline.sha256 || exit 1
    echo "Security baseline created."
fi

pids=()

# Stop background services when exiting
cleanup() {
    echo "Stopping Bastawisy..."

    for pid in "${pids[@]}"; do
        kill "$pid" 2>/dev/null
    done

    wait
    echo "Bastawisy stopped."
}

trap 'exit 0' INT TERM
trap cleanup EXIT

echo "Starting Bastawisy..."

# Start Collector
bash collector/collect.sh > data/collector.log 2>&1 &
pids+=("$!")

# Start Brain
bash brain/run.sh > data/brain.log 2>&1 &
pids+=("$!")

# Start local web server
busybox httpd -f -p 127.0.0.1:8080 -h "$PWD" &
pids+=("$!")

sleep 2

# Start Security Guard
bash guard/run.sh > data/guard.log 2>&1 &
pids+=("$!")

# Verify background services
for pid in "${pids[@]}"; do
    if ! kill -0 "$pid" 2>/dev/null; then
        echo "Error: A service failed to start."
        exit 1
    fi
done

echo "All services started."
echo "Dashboard: http://localhost:8080/web/"
echo "Report: http://localhost:8080/web/report.html"
echo "Press Ctrl+C to stop Bastawisy."

wait -n