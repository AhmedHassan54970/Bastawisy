
#!/bin/bash

# Use standard English output
export LC_ALL=C

# Move to the main project directory
cd "$(dirname "$0")/.." || exit 1

mkdir -p data

# Define log files
LOG="data/history.csv"
ALERTS="data/alerts.log"

touch "$ALERTS"

# Calculate system load threshold
CPU_CORES=$(nproc)
LOAD_THRESHOLD=$(awk -v cores="$CPU_CORES" \
    'BEGIN {printf "%.2f", cores * 0.70}')

# Initialize the CSV header
if [ ! -s "$LOG" ]; then
    echo "timestamp,cpu,ram,disk,rx,tx,load,zombies" > "$LOG"
fi

# Display and save alerts
alert() {
    echo "$(date '+%F %T') | $1" | tee -a "$ALERTS"
}

# Start the monitoring loop
while true; do

    timestamp=$(date +%s)

    # Collect CPU and RAM usage
    cpu=$(top -bn2 -d 1 | awk '/%Cpu/ {v=100-$8} END {printf "%.2f",v}')
    ram=$(free -m | awk '/^Mem:/ {printf "%.2f",$3/$2*100}')

    # Collect disk usage
    disk=$(df / | awk 'NR==2 {gsub(/%/,"",$5); print $5}')

    # Collect network traffic, excluding loopback
    rx=$(awk 'NR>2 && $1!="lo:" {sum+=$2} END {printf "%.0f",sum}' /proc/net/dev)
    tx=$(awk 'NR>2 && $1!="lo:" {sum+=$10} END {printf "%.0f",sum}' /proc/net/dev)

    # Collect system load and zombie processes
    load=$(awk '{print $1}' /proc/loadavg)
    zombies=$(ps -eo stat | awk '/^Z/ {n++} END {print n+0}')

    # Save measurements
    echo "$timestamp,$cpu,$ram,$disk,$rx,$tx,$load,$zombies" | tee -a "$LOG"

    # Check CPU usage
    if awk -v v="$cpu" 'BEGIN {exit !(v > 70)}'; then
        alert "TIRED - High CPU usage: $cpu%"
    fi

    # Check system load
    if awk -v v="$load" -v limit="$LOAD_THRESHOLD" \
        'BEGIN {exit !(v > limit)}'; then
        alert "TIRED - High system load: $load (Threshold: $LOAD_THRESHOLD)"
    fi

    # Check RAM usage
    if awk -v v="$ram" 'BEGIN {exit !(v > 80)}'; then
        alert "WARNING - High RAM usage: $ram%"
    fi

    # Check disk usage
    if [ "$disk" -gt 85 ]; then
        alert "HUNGRY - Low disk space: $disk%"
    fi

    # Check for zombie processes
    if [ "$zombies" -ge 1 ]; then
        alert "FEVERISH - Zombie processes detected: $zombies"
    fi

    # Wait before collecting again
    sleep 4

done
