const shootingArea = document.getElementById("shootingArea");
const goal = document.getElementById("goal");

let shots = JSON.parse(localStorage.getItem("shots")) || [];

// ---------------- BUTTON GROUPS ----------------

function setupGroup(id) {

    const buttons = document.querySelectorAll(`#${id} button`);

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            buttons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

        });

    });

}

setupGroup("footGroup");
setupGroup("typeGroup");
setupGroup("resultGroup");

// ---------------- GET SELECTED ----------------

function getSelected(id) {
    return document.querySelector(`#${id} .active`).innerText;
}

// ---------------- CLICK TO ADD SHOT ----------------

shootingArea.addEventListener("click", (e) => {

    const area = shootingArea.getBoundingClientRect();
    const goalRect = goal.getBoundingClientRect();

    const x = e.clientX - area.left;
    const y = e.clientY - area.top;

    let result = getSelected("resultGroup");

    // Outside goal = automatically missed

    if (
        e.clientX < goalRect.left ||
        e.clientX > goalRect.right ||
        e.clientY < goalRect.top ||
        e.clientY > goalRect.bottom
    ) {

        result = "Missed";

    }

    const shot = {

        x,
        y,

        foot: getSelected("footGroup"),
        type: getSelected("typeGroup"),
        result

    };

    shots.push(shot);

    localStorage.setItem("shots", JSON.stringify(shots));

    drawShot(shot);

    updateStats();

});

// ---------------- DRAW MARKER ----------------

function drawShot(shot) {

    const marker = document.createElement("div");

    marker.classList.add("marker");

    if (shot.result === "Goal")
        marker.classList.add("goalMarker");

    else if (shot.result === "Saved")
        marker.classList.add("savedMarker");

    else
        marker.classList.add("missedMarker");

    marker.style.left = shot.x + "px";
    marker.style.top = shot.y + "px";

    shootingArea.appendChild(marker);

}

// ---------------- PERCENT ----------------

function percent(goals, total) {

    if (total === 0)
        return "0.0%";

    return ((goals / total) * 100).toFixed(1) + "%";

}

// ---------------- BREAKDOWN ----------------

function breakdown(filter) {

    const filtered = shots.filter(filter);

    const goals = filtered.filter(s => s.result === "Goal").length;

    return `${goals} / ${filtered.length} (${percent(goals, filtered.length)})`;

}

// ---------------- UPDATE STATS ----------------

function updateStats() {

    const total = shots.length;

    const goals = shots.filter(s => s.result === "Goal").length;

    const saved = shots.filter(s => s.result === "Saved").length;

    const missed = shots.filter(s => s.result === "Missed").length;

    // Overall

    document.getElementById("totalShots").innerText = total;

    document.getElementById("goalCount").innerText = goals;

    document.getElementById("savedCount").innerText = saved;

    document.getElementById("missedCount").innerText = missed;

    document.getElementById("overallConversion").innerText =
        percent(goals, total);

    document.getElementById("onTarget").innerText =
        percent(goals + saved, total);

    // Foot Breakdown

    document.getElementById("leftStats").innerText =
        breakdown(s => s.foot === "Left");

    document.getElementById("rightStats").innerText =
        breakdown(s => s.foot === "Right");

    document.getElementById("headerStats").innerText =
        breakdown(s => s.foot === "Header");

    // Shot Type Breakdown

    document.getElementById("powerStats").innerText =
        breakdown(s => s.type === "Power");

    document.getElementById("curlStats").innerText =
        breakdown(s => s.type === "Curl");

    document.getElementById("volleyStats").innerText =
        breakdown(s => s.type === "Volley");

    document.getElementById("penaltyStats").innerText =
        breakdown(s => s.type === "Penalty");

    document.getElementById("freeKickStats").innerText =
        breakdown(s => s.type === "Free Kick");

}

// ---------------- LOAD SAVED SHOTS ----------------

function loadShots() {

    shots.forEach(drawShot);

    updateStats();

}

loadShots();

document.getElementById("resetShotBtn").addEventListener("click", () => {

    if (shots.length === 0) return;

    // 1. remove last shot from array
    shots.pop();

    // 2. save updated array to localStorage
    localStorage.setItem("shots", JSON.stringify(shots));

    // 3. remove last marker from UI
    const markers = document.querySelectorAll(".marker");
    if (markers.length > 0) {
        markers[markers.length - 1].remove();
    }

    // 4. update stats again
    updateStats();

});