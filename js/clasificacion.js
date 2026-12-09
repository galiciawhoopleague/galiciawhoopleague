const resultsPage = document.querySelector(".results-page");
const drivers = new Map();
let completedRaces = 0;

// Cada tabla de carrera contiene los puntos oficiales publicados para esa prueba.
for (const raceTable of resultsPage.querySelectorAll("[data-race-results]")) {
    const rows = raceTable.tBodies[0].rows;
    if (rows.length === 0) continue;

    completedRaces += 1;
    raceTable.hidden = false;
    const pending = raceTable.parentElement.querySelector("[data-pending]");
    if (pending) pending.hidden = true;

    for (const row of rows) {
        const [place, name, bib, points] = Array.from(row.cells, cell => cell.textContent.trim());
        const driver = drivers.get(bib) ?? { bib, name, points: 0, finishes: [] };
        driver.points += Number(points);
        driver.finishes.push(Number(place));
        drivers.set(bib, driver);
    }
}

for (const driver of drivers.values()) {
    driver.finishes.sort((a, b) => a - b);
}

function compareStandings(a, b) {
    if (a.points !== b.points) return b.points - a.points;

    // Tras los puntos, prima el número de victorias y luego los siguientes mejores puestos.
    for (let i = 0; i < Math.max(a.finishes.length, b.finishes.length); i++) {
        const placeA = a.finishes[i] ?? Infinity;
        const placeB = b.finishes[i] ?? Infinity;
        if (placeA !== placeB) return placeA - placeB;
    }

    return 0;
}

const standings = [...drivers.values()].sort(
    (a, b) => compareStandings(a, b) || a.name.localeCompare(b.name, "es")
);
const generalTable = resultsPage.querySelector("#tabla-general");
const overview = resultsPage.querySelector("#resumen-general");
const racesLabel = completedRaces === 1 ? "carrera" : "carreras";

overview.textContent = completedRaces
    ? `${standings.length} pilotos · ${completedRaces} ${racesLabel} con resultados`
    : "Pendiente de los primeros resultados";

let position = 1;
standings.forEach((driver, index) => {
    if (index > 0 && compareStandings(standings[index - 1], driver) !== 0) {
        position = index + 1;
    }

    const row = generalTable.tBodies[0].insertRow();
    const name = document.createElement("th");
    name.scope = "row";
    name.textContent = driver.name;
    row.insertCell().textContent = position;
    row.append(name);
    row.insertCell().textContent = driver.bib;
    row.insertCell().textContent = driver.points;
});
generalTable.hidden = standings.length === 0;

const switcher = resultsPage.querySelector(".results-switcher");
const links = switcher.querySelectorAll("a");
const panels = [...resultsPage.querySelectorAll("[data-results-panel]")];

function showRanking() {
    const selected = panels.find(panel => "#" + panel.id === location.hash) ?? panels[0];
    for (const panel of panels) panel.hidden = panel !== selected;

    for (const link of links) {
        if (link.hash === "#" + selected.id) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    }
}

switcher.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, "", link.hash);
    showRanking();
});

window.addEventListener("popstate", showRanking);
window.addEventListener("hashchange", showRanking);
showRanking();
