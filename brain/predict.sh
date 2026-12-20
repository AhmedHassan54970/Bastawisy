
#!/bin/bash

cd "$(dirname "$0")/.." || exit 1

HISTORY="data/history.csv"
OUTPUT="data/prediction.json"

# Check whether historical data exists
if [ ! -s "$HISTORY" ]; then
    echo "No historical data available."
    exit 1
fi

# Analyze recent measurements using AWK
tail -n 120 "$HISTORY" | awk -F, '

# Calculate a linear trend and predict 30 minutes ahead
function forecast(sy, sxy, slope, result) {
    slope = (n*sxy - sx*sy) / (n*sxx - sx*sx)
    result = sy/n + slope*(last + 1800 - sx/n)

    if (result > 100) result = 100
    if (result < 0) result = 0

    return result
}

NF == 8 && $1 ~ /^[0-9]+$/ {
    if (n == 0) start = $1

    t = $1 - start
    last = t

    n++
    sx += t
    sxx += t*t

    cpu += $2
    ram += $3
    disk += $4

    xcpu += t*$2
    xram += t*$3
    xdisk += t*$4
}

END {
    # Require enough historical measurements
    if (n < 12 || last < 50 || n*sxx-sx*sx == 0) {
        print "{\"mood\":\"unknown\",\"reason\":\"Not enough historical data\"}"
        exit
    }

    predictedCPU = forecast(cpu, xcpu)
    predictedRAM = forecast(ram, xram)
    predictedDisk = forecast(disk, xdisk)

    mood = "happy"
    reason = "No resource threshold predicted to be exceeded"

    # Check predicted resource thresholds
    if (predictedCPU > 70) {
        mood = "worried"
        reason = "CPU usage may exceed 70 percent"
    }
    else if (predictedRAM > 80) {
        mood = "worried"
        reason = "RAM usage may exceed 80 percent"
    }
    else if (predictedDisk > 85) {
        mood = "worried"
        reason = "Disk usage may exceed 85 percent"
    }

    # Export the prediction as JSON
    printf "{\"mood\":\"%s\",\"reason\":\"%s\",", mood, reason
    printf "\"cpu\":%.2f,\"ram\":%.2f,\"disk\":%.2f}\n", predictedCPU, predictedRAM, predictedDisk
}
' > "$OUTPUT"

cat "$OUTPUT"
