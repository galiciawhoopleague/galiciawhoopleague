function mountMonthlyCalendar(view) {
    const labels = { race: "Carrera oficial", special: "Evento especial" };
    const entries = Array.from(document.querySelectorAll("[data-calendar-kind]"), entry => {
        const dates = Array.from(entry.querySelectorAll(".calendar-date time"), time => time.dateTime);
        return {
            id: entry.id,
            kind: entry.dataset.calendarKind,
            title: entry.querySelector("h3").textContent,
            place: entry.querySelector(".calendar-place").textContent,
            label: entry.querySelector(".calendar-date").textContent,
            start: dates[0],
            end: dates.at(-1)
        };
    }).filter(entry => entry.start).sort((a, b) => a.start.localeCompare(b.start));

    if (entries.length === 0) return;

    const firstMonth = entries[0].start.slice(0, 7);
    const lastMonth = entries.map(entry => entry.end).sort().at(-1).slice(0, 7);
    const madridDate = new Intl.DateTimeFormat("en", {
        timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit"
    });
    const dateParts = Object.fromEntries(madridDate.formatToParts(new Date()).map(({ type, value }) => [type, value]));
    const today = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
    const monthFormat = new Intl.DateTimeFormat("es-ES", { timeZone: "UTC", month: "long", year: "numeric" });
    const dayFormat = new Intl.DateTimeFormat("es-ES", { timeZone: "UTC", day: "numeric", month: "long" });
    const monthTitle = view.querySelector("#mes-calendario");
    const previous = view.querySelector("#mes-anterior");
    const next = view.querySelector("#mes-siguiente");
    const grid = view.querySelector(".calendar-grid tbody");
    const agenda = view.querySelector("#agenda-eventos");
    const agendaTitle = view.querySelector("#titulo-agenda");
    const empty = view.querySelector("#agenda-vacia");
    const clearSelection = view.querySelector("#agenda-mes-completo");
    const todayMonth = today.slice(0, 7);

    let currentMonth = todayMonth < firstMonth ? firstMonth : todayMonth > lastMonth ? lastMonth : todayMonth;
    let selectedDay = "";

    function isoDate(date) {
        return date.toISOString().slice(0, 10);
    }

    function monthDate(offset = 0) {
        const [year, month] = currentMonth.split("-").map(Number);
        return new Date(Date.UTC(year, month - 1 + offset, 1));
    }

    function eventsOn(day) {
        return entries.filter(entry => entry.start <= day && day <= entry.end);
    }

    function dot(kind) {
        const mark = document.createElement("span");
        mark.className = "calendar-dot calendar-dot--" + kind;
        mark.setAttribute("aria-hidden", "true");
        return mark;
    }

    function showAgenda() {
        const monthStart = currentMonth + "-01";
        const nextMonthStart = isoDate(monthDate(1));
        const events = selectedDay ? eventsOn(selectedDay) : entries.filter(
            entry => entry.start < nextMonthStart && entry.end >= monthStart
        );

        agendaTitle.textContent = selectedDay
            ? dayFormat.format(new Date(selectedDay + "T00:00:00Z"))
            : "Eventos del mes";
        clearSelection.hidden = !selectedDay;
        empty.hidden = events.length > 0;
        agenda.replaceChildren();

        for (const entry of events) {
            const item = document.createElement("li");
            const link = document.createElement("a");
            const date = document.createElement("small");
            const title = document.createElement("strong");
            const place = document.createElement("small");

            link.href = "#" + entry.id;
            date.append(dot(entry.kind), entry.label);
            title.textContent = entry.title;
            place.textContent = entry.place;
            link.append(date, title, place);
            item.append(link);
            agenda.append(item);
        }

        for (const button of grid.querySelectorAll("button[data-day]")) {
            button.setAttribute("aria-pressed", String(button.dataset.day === selectedDay));
        }
    }

    function renderMonth() {
        const date = monthDate();
        const firstWeekday = (date.getUTCDay() + 6) % 7;
        const dayCount = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
        const weekCount = Math.ceil((firstWeekday + dayCount) / 7);

        monthTitle.textContent = monthFormat.format(date);
        previous.disabled = currentMonth === firstMonth;
        next.disabled = currentMonth === lastMonth;
        grid.replaceChildren();

        for (let week = 0; week < weekCount; week++) {
            const row = grid.insertRow();
            for (let weekday = 0; weekday < 7; weekday++) {
                const cell = row.insertCell();
                const day = week * 7 + weekday - firstWeekday + 1;
                if (day < 1 || day > dayCount) continue;

                const iso = currentMonth + "-" + String(day).padStart(2, "0");
                const events = eventsOn(iso);
                const element = document.createElement(events.length ? "button" : "span");
                element.textContent = day;
                if (iso === today) element.setAttribute("aria-current", "date");

                if (events.length) {
                    const marks = document.createElement("span");
                    marks.className = "calendar-day-marks";
                    for (const kind of new Set(events.map(event => event.kind))) marks.append(dot(kind));
                    element.type = "button";
                    element.dataset.day = iso;
                    element.setAttribute("aria-controls", "agenda-eventos");
                    const description = events.map(event => labels[event.kind] + " · " + event.title).join(", ");
                    element.setAttribute("aria-label", dayFormat.format(new Date(iso + "T00:00:00Z")) + " · " + description);
                    element.append(marks);
                } else {
                    element.className = "calendar-day-number";
                }
                cell.append(element);
            }
        }
        showAgenda();
    }

    function changeMonth(offset) {
        currentMonth = isoDate(monthDate(offset)).slice(0, 7);
        selectedDay = "";
        renderMonth();
    }

    previous.addEventListener("click", () => changeMonth(-1));
    next.addEventListener("click", () => changeMonth(1));

    grid.addEventListener("click", event => {
        const button = event.target.closest("button[data-day]");
        if (!button) return;
        selectedDay = selectedDay === button.dataset.day ? "" : button.dataset.day;
        showAgenda();
    });

    clearSelection.addEventListener("click", () => {
        const button = grid.querySelector('[aria-pressed="true"]');
        selectedDay = "";
        showAgenda();
        button?.focus();
    });

    renderMonth();
    view.hidden = false;
}

mountMonthlyCalendar(document.getElementById("vista-mensual"));
