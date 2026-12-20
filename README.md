# Bastawisy — Operating System Companion

## Project Overview

Bastawisy is an interactive system pet that monitors Linux system resources, detects suspicious activity and predicts potential resource problems.

## Technologies

- Bash
- AWK
- HTML
- CSS
- JavaScript
- BusyBox HTTP Server
- Git

## Components

| Component | Function |
|---|---|
| Collector | Collects system measurements |
| Face | Displays live metrics, moods and alerts |
| Brain | Predicts resource usage 30 minutes ahead |
| Guard | Detects new listening ports and file integrity violations |
| Report | Displays statistics and graphs for the last hour |

## Bastawisy's Moods

| Mood | Condition |
|---|---|
| Happy | Normal system activity |
| Tired | High CPU usage |
| Hungry | Disk usage above 85% |
| Feverish | Zombie processes detected |
| Scared | Security violation detected |
| Worried | Predicted resource problem |
| Sleeping | CPU below 10% for three minutes |

## How to Run

Install BusyBox:

`sudo apt install busybox -y`

Start the project:

`bash start.sh`

Dashboard: http://localhost:8080/web/

Report: http://localhost:8080/web/report.html

Press Ctrl+C to stop the project.

## Limitations

- Predictions use historical trends and are not guaranteed.
- Security monitoring uses two detection mechanisms.
- Legitimate new listening ports may trigger false positives.
- Network measurements represent cumulative transferred data.

## Team Members

Add team member names, responsibilities and mood artwork contributions here.