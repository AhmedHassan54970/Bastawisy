
#!/bin/bash

# Use English output and standard decimal formatting
export LC_ALL=C

# Move to the main project directory
cd "$(dirname "$0")/.." || exit 1

# Create the data directory if it does not exist
mkdir -p data

# Define the history and alert file paths
LOG="data/history.csv"
ALERTS="data/alerts.log"

# Create the alerts file if it does not exist
touch "$ALERTS"

# Write CSV headers if the history file is empty or missing
if [ ! -s "$LOG" ]; then
    echo "timestamp,cpu,ram,disk,rx,tx,load,zombies" > "$LOG"
fi

# Define a function to display and save alerts
alert() {
    echo "$(date '+%F %T') | $1" | tee -a "$ALERTS"
}

# Start an infinite monitoring loop
while true; do

    # Get the current Unix timestamp
    timestamp=$(date +%s)

    # Calculate CPU usage by subtracting idle CPU from 100
    # Use the second measurement for better accuracy
    cpu=$(top -bn2 -d 1 | awk '/%Cpu/ {v=100-$8} END {printf "%.2f",v}')

    # Calculate the percentage of used RAM
    ram=$(free -m | awk '/^Mem:/ {printf "%.2f",$3/$2*100}')

    # Get disk usage percentage and remove the % symbol
    disk=$(df / | awk 'NR==2 {gsub(/%/,"",$5); print $5}')

    # Calculate total received network bytes
    # Exclude the loopback interface
    rx=$(awk 'NR>2 && $1!="lo:" {sum+=$2} END {printf "%.0f",sum}' /proc/net/dev)

    # Calculate total transmitted network bytes
    # Exclude the loopback interface
    tx=$(awk 'NR>2 && $1!="lo:" {sum+=$10} END {printf "%.0f",sum}' /proc/net/dev)

    # Get the system load average for the last minute
    load=$(awk '{print $1}' /proc/loadavg)

    # Count processes in the zombie state
    zombies=$(ps -eo stat | awk '/^Z/ {n++} END {print n+0}')

    # Display the collected metrics and append them to the CSV
    echo "$timestamp,$cpu,$ram,$disk,$rx,$tx,$load,$zombies" | tee -a "$LOG"

    # Check whether CPU usage exceeds 70%
    if awk -v v="$cpu" 'BEGIN {exit !(v > 70)}'; then
        alert "TIRED - High CPU usage: $cpu%"
    fi

    # Check whether RAM usage exceeds 80%
    if awk -v v="$ram" 'BEGIN {exit !(v > 80)}'; then
        alert "WARNING - High RAM usage: $ram%"
    fi

    # Check whether disk usage exceeds 85%
    if [ "$disk" -gt 85 ]; then
        alert "HUNGRY - Low disk space: $disk%"
    fi

    # Check whether at least one zombie process exists
    if [ "$zombies" -ge 1 ]; then
        alert "FEVERISH - Zombie processes detected: $zombies"
    fi

    # Wait four seconds before the next measurement
    # CPU sampling takes approximately one additional second
    sleep 4

# Repeat the monitoring loop
done
