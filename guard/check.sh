#!/bin/bash

cd "$(dirname "$0")/.." || exit 1

mkdir -p data

BASELINE="data/ports_baseline.txt"
CURRENT="data/ports_current.txt"
ALERTS="data/alerts.log"
STATUS="data/security.json"

# Collect listening ports with process information
# Collect listening ports and handle collection failures
if ! SOCKETS=$(ss -H -tulnp); then

    echo "Error: Unable to collect listening ports."

    echo '{"securityAlert":null,"reason":"Port check unavailable"}' > "$STATUS"

    exit 2

fi

printf '%s\n' "$SOCKETS" |
    awk 'NF >= 5 {print $1, $5}' |
    sort -u > "$CURRENT"

# Create the initial port baseline
if [ ! -f "$BASELINE" ]; then
    cp "$CURRENT" "$BASELINE"
    echo "Initial port baseline created."
fi

# Check whether a local port belongs to VS Code Server
is_vscode_port() {
    local protocol="$1"
    local address="$2"
    local matches pid executable pids

    # Only consider local TCP ports
    [[ "$protocol" == "tcp" ]] || return 1
    [[ "$address" == 127.0.0.1:* ]] || return 1

    matches=$(printf '%s\n' "$SOCKETS" |
        awk -v p="$protocol" -v a="$address" \
        '$1 == p && $5 == a')

    [ -n "$matches" ] || return 1

    # Require process information for every matching socket
    if printf '%s\n' "$matches" | grep -qv 'pid='; then
        return 1
    fi

    pids=$(printf '%s\n' "$matches" |
        grep -oE 'pid=[0-9]+' |
        cut -d= -f2 |
        sort -u)

    [ -n "$pids" ] || return 1

    # Verify the executable of every associated process
    for pid in $pids; do
        executable=$(readlink -f "/proc/$pid/exe") ||
            return 1

        case "$executable" in
            "$HOME"/.vscode-server/bin/*/node|\
            "$HOME"/.vscode-server/cli/servers/*/server/node)
                ;;
            *)
                return 1
                ;;
        esac
    done

    return 0
}

# Identify new listening ports
NEW_PORTS=$(comm -13 "$BASELINE" "$CURRENT")

SUSPICIOUS=""

# Filter verified VS Code ports
while read -r protocol address; do

    [ -z "$protocol" ] && continue

    if is_vscode_port "$protocol" "$address"; then
        echo "Ignored VS Code port: $address"
    else
        SUSPICIOUS+="$protocol $address"$'\n'
    fi

done <<< "$NEW_PORTS"

# Generate security alerts
if [ -n "$SUSPICIOUS" ]; then

    echo "$(date '+%F %T') | SCARED - New listening port detected" |
        tee -a "$ALERTS"

    printf '%s' "$SUSPICIOUS"

    echo '{"securityAlert":true,"reason":"New listening port detected"}' > "$STATUS"

else

    echo "No unexpected new listening ports detected."

    echo '{"securityAlert":false,"reason":"System is secure"}' > "$STATUS"

fi.