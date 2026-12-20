# Bastawisy — Bug Stories

## Bug 1 — Port 8080 Already in Use

- Problem: The web server failed to start.
- Cause: A previous BusyBox server was still running.
- Investigation: Used ss and process monitoring commands.
- Solution: Stopped the previous server and added a port availability check to start.sh.
- Result: Bastawisy successfully stopped and restarted.

## Bug 2 — False Security Alert

- Problem: Bastawisy displayed the Scared mood during normal operation.
- Cause: The Guard detected Bastawisy's own web server on port 8080 as a new listening port.
- Investigation: Compared current listening ports with the baseline.
- Solution: Added the trusted local web server to the baseline.
- Result: The false security alert was cleared.

## Bug 3 — Bash Syntax Error

- Problem: The Collector failed during the Hungry mood test.
- Cause: Incorrect if statement syntax and a duplicated then keyword.
- Investigation: Reviewed the script and used bash -n.
- Solution: Corrected the conditional statements.
- Result: The Collector passed syntax validation and resumed monitoring.