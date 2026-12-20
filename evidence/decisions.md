# Bastawisy — Decision Log

| Decision | Options considered | Selected option | Reason |
|---|---|---|---|
| Log format | CSV or JSON Lines | CSV | Easy to process using Bash, AWK and JavaScript. |
| Collection interval | 1, 5 or 10 seconds | 5 seconds | Balance between responsiveness and resource consumption. |
| Extra metric | CPU temperature or zombie processes | Zombie processes | Temperature readings may be unavailable in WSL. |
| Prediction method | Moving average or linear regression | Linear regression | Estimates future resource usage based on historical trends. |
| Web server | Apache, Nginx or BusyBox | BusyBox | Lightweight and simple to configure. |
| Character design | ASCII or pixel art | Pixel art with ASCII faces | Gives Bastawisy a unique personality. |
| Security monitoring | Failed logins, listening ports or file integrity | Listening ports and file integrity | Suitable for monitoring our local Linux environment. |
| Report design | Tables or graphs | Both | Makes historical measurements easier to understand. |
| Deployment | Docker or native Linux | Native Linux using WSL | Docker was removed from the project scope. |

