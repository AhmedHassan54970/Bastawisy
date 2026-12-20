
// Load system measurements from the last hour
async function loadReport() {
    try {
        const response = await fetch("../data/history.csv", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("History unavailable");
        }

        const csv = await response.text();
        const now = Date.now() / 1000;
        const oneHourAgo = now - 3600;

        // Extract measurements recorded during the last hour
        const rows = csv.trim().split("\n")
            .slice(1)
            .map(row => row.split(",").map(Number))
            .filter(row =>
                row.length === 8 &&
                row.every(Number.isFinite) &&
                row[0] >= oneHourAgo &&
                row[0] <= now
            );

        document.getElementById("report-time").textContent =
            "Generated: " + new Date().toLocaleString();

        document.getElementById("sample-count").textContent =
            "Samples: " + rows.length;

        await loadReportAlerts(oneHourAgo, now);

        if (rows.length === 0) {
            document.getElementById("report-time").textContent =
                "No measurements recorded during the last hour.";
            return;
        }

        // Calculate resource statistics
        const cpu = rows.map(row => row[1]);
        const ram = rows.map(row => row[2]);
        const disk = rows.map(row => row[3]);

        const average = values =>
            values.reduce((sum, value) => sum + value, 0)
            / values.length;

        document.getElementById("avg-cpu").textContent =
            average(cpu).toFixed(2) + "%";

        document.getElementById("max-cpu").textContent =
            Math.max(...cpu).toFixed(2) + "%";

        document.getElementById("avg-ram").textContent =
            average(ram).toFixed(2) + "%";

        document.getElementById("max-ram").textContent =
            Math.max(...ram).toFixed(2) + "%";

        document.getElementById("avg-disk").textContent =
            average(disk).toFixed(2) + "%";

        drawChart(rows, oneHourAgo);

    } catch (error) {
        console.error(error);

        document.getElementById("report-time").textContent =
            "Unable to load report.";
    }
}

// Draw the resource usage graph
function drawChart(rows, start) {
    const canvas = document.getElementById("resource-chart");
    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;
    const padding = 45;

    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    ctx.clearRect(0, 0, width, height);
    ctx.font = "12px Arial";

    // Draw horizontal grid lines
    for (let value = 0; value <= 100; value += 20) {
        const y = height - padding -
            (value / 100) * chartHeight;

        ctx.strokeStyle = "#334155";
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.fillText(value + "%", 5, y + 4);
    }

    // Draw time labels
    for (let minute = 0; minute <= 60; minute += 15) {
        const x = padding + (minute / 60) * chartWidth;

        ctx.fillStyle = "#94a3b8";
        ctx.fillText(
            minute === 60 ? "Now" : "-" + (60 - minute) + "m",
            x - 12,
            height - 15
        );
    }

    // Draw a line for each resource
    function drawLine(column, color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();

        rows.forEach((row, index) => {
            const x = padding +
                ((row[0] - start) / 3600) * chartWidth;

            const y = height - padding -
                (row[column] / 100) * chartHeight;

            if (index === 0 ||
                row[0] - rows[index - 1][0] > 15) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();
    }

    drawLine(1, "#38bdf8"); // CPU
    drawLine(2, "#4ade80"); // RAM
    drawLine(3, "#facc15"); // Disk

    // Draw the chart legend
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("CPU", 300, 20);

    ctx.fillStyle = "#4ade80";
    ctx.fillText("RAM", 370, 20);

    ctx.fillStyle = "#facc15";
    ctx.fillText("Disk", 440, 20);
}

// Load alerts recorded during the last hour
async function loadReportAlerts(start, now) {
    const response = await fetch("../data/alerts.log", {
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error("Alerts unavailable");
    }

    const content = await response.text();

    const alerts = content.split("\n")
        .filter(line => {
            const timestamp = line.split(" | ")[0];
            const time = new Date(
                timestamp.replace(" ", "T")
            ).getTime() / 1000;

            return time >= start && time <= now;
        });

    document.getElementById("total-alerts").textContent =
        alerts.length;

    const list = document.getElementById("report-alerts");
    list.replaceChildren();

    if (alerts.length === 0) {
        const item = document.createElement("li");
        item.textContent = "No alerts during the last hour.";
        list.appendChild(item);
    }

    alerts.reverse().forEach(alert => {
        const item = document.createElement("li");
        item.textContent = alert;
        list.appendChild(item);
    });
}

// Generate and refresh the report
loadReport();
setInterval(loadReport, 30000);
