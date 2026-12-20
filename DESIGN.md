# Bastawisy — Design Document

## A. Log Format
- Format: CSV
- Separator: Comma
- Fields: Timestamp, CPU, RAM, Disk, Network RX, Network TX, Load Average, Zombie Processes.
- Collection interval: 5 seconds.

## B. Thresholds
Initial proposed thresholds:
- CPU: Above 70%.
- RAM: Above 80%.
- Disk: Above 85% used.
- Sleeping: CPU below 10% for 3 minutes.
- Zombie processes: 1 or more.

These thresholds will be adjusted after collecting real measurements and performing stress tests.

## C. Personality
- Name: Bastawisy.
- Appearance: White cat with a black mustache.
- Personality: Funny Egyptian cat.
- Habit: Sneezes when network activity is high.
- Moods: Happy, Tired, Hungry, Feverish, Scared, Worried and Sleeping.

## D. Extra Metric
Zombie processes will replace CPU temperature because the project runs inside WSL, where temperature readings may not be available.

Bastawisy becomes Feverish when zombie processes exceed the configured threshold.

## E. Report Style
- Dark-themed dashboard.
- Live system metrics.
- Seven ASCII faces and cat images.
- Last five alerts.
- Last-hour statistics with charts and tables.

## Technologies
Bash, AWK, HTML, CSS, JavaScript and Git.

No Python or Docker.