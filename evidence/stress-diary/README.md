# Bastawisy — Stress Diary

## Experiment 1 — CPU Stress

- Method: Run multiple yes processes.
- Duration: 30 seconds.
- Expected result: CPU usage exceeds 70%.
- Observed result: CPU usage reached approximately 100% during earlier tests.
- Alert: TIRED.
- Evidence: CPU stress screenshot and collector logs.

## Experiment 2 — RAM Stress

- Method: Allocate 1 GB of memory using stress-ng.
- Duration: 30 seconds.
- Expected result: Increased RAM usage.
- Observed result: Record the actual measurements from the screenshot.
- Evidence: RAM stress screenshot.

## Experiment 3 — Disk Stress

- Method: Create a temporary 1 GB file using fallocate.
- Expected result: Increased disk consumption.
- Observed result: Record the actual disk measurements.
- Cleanup: Delete the temporary file.

## Controlled Mood Tests

- Hungry: Temporarily lowered the disk threshold.
- Worried: Used a controlled prediction value.
- Feverish: Detected an actual zombie process.

The temporary testing conditions were removed after testing.