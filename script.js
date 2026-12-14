// script.js – das Verhalten der Seite

// Zustand (state): Wie oft wurde schon geklickt?
let klicks = 0;

// Elemente aus index.html holen
const knopf = document.getElementById("knopf");
const ausgabe = document.getElementById("ausgabe");

// Wenn der Knopf geklickt wird: Zustand ändern und neu anzeigen
knopf.addEventListener("click", function () {
  klicks = klicks + 1;
  ausgabe.textContent = "Sie haben " + klicks + " Mal geklickt.";
});


// ---------------------------------------------------------------
// Calendar module
// ---------------------------------------------------------------

const monthNames = ["Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember"];
const weekdayNames = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

// Leap year in the Gregorian calendar:
// divisible by 4, but not by 100 – unless divisible by 400
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

// Number of days in a month (month: 0 = January ... 11 = December)
function daysInMonth(year, month) {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month === 1 && isLeapYear(year)) {
    return 29;
  }
  return days[month];
}

// Weekday of the 1st of the month, Monday = 0 ... Sunday = 6
function firstWeekday(year, month) {
  const date = new Date(year, month, 1);
  return (date.getDay() + 6) % 7;
}

// Date as text "YYYY-MM-DD" (also used as key for the to-dos)
function dateToText(year, month, day) {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return year + "-" + mm + "-" + dd;
}

// State
const today = new Date();
let shownYear = today.getFullYear();
let shownMonth = today.getMonth();
let selectedDate = null; // e.g. "2026-12-14"
let todos = {};          // { "2026-12-14": [ { text: "...", done: false } ] }

try {
  todos = JSON.parse(localStorage.getItem("calendarTodos")) || {};
} catch (error) {
  todos = {};
}

// Get elements
const monthNameElement = document.getElementById("monthName");
const yearInput = document.getElementById("yearInput");
const weekdaysElement = document.getElementById("weekdays");
const daysElement = document.getElementById("days");
const todoSection = document.getElementById("todoSection");
const todoTitle = document.getElementById("todoTitle");
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoMessage = document.getElementById("todoMessage");
const todoList = document.getElementById("todoList");

let speicherFuerSelbsttests = null;

function saveTodos() {
  const speicher = speicherFuerSelbsttests || localStorage;
  speicher.setItem("calendarTodos", JSON.stringify(todos));
}

// Rebuild the month grid. direction: "next", "previous" or empty (no animation)
function showMonth(direction) {
  monthNameElement.textContent = monthNames[shownMonth];
  yearInput.value = shownYear;
  daysElement.innerHTML = "";

  // Empty cells before the 1st of the month
  for (let i = 0; i < firstWeekday(shownYear, shownMonth); i++) {
    daysElement.appendChild(document.createElement("div"));
  }

  const dayCount = daysInMonth(shownYear, shownMonth);
  for (let day = 1; day <= dayCount; day++) {
    const dateText = dateToText(shownYear, shownMonth, day);
    const cell = document.createElement("div");
    cell.className = "day";
    cell.textContent = day;
    if (dateText === dateToText(today.getFullYear(), today.getMonth(), today.getDate())) {
      cell.classList.add("today");
    }
    if (dateText === selectedDate) {
      cell.classList.add("selected");
    }
    if (todos[dateText] && todos[dateText].length > 0) {
      cell.classList.add("has-todos");
    }
    cell.addEventListener("click", function () {
      selectedDate = dateText;
      showMonth();
      showTodos();
    });
    daysElement.appendChild(cell);
  }

  // Restart the animation
  daysElement.classList.remove("from-right", "from-left");
  if (direction) {
    void daysElement.offsetWidth; // forces the animation to restart
    daysElement.classList.add(direction === "next" ? "from-right" : "from-left");
  }
}

// Show the to-dos of the selected day
function showTodos() {
  if (!selectedDate) {
    todoSection.hidden = true;
    return;
  }
  todoSection.hidden = false;
  todoTitle.textContent = "Pendenzen am " + selectedDate;
  todoList.innerHTML = "";

  const list = todos[selectedDate] || [];
  list.forEach(function (entry, index) {
    const item = document.createElement("li");
    if (entry.done) {
      item.classList.add("done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = entry.done;
    checkbox.addEventListener("change", function () {
      entry.done = checkbox.checked;
      saveTodos();
      showTodos();
    });

    const text = document.createElement("span");
    text.textContent = entry.text; // textContent: safe against injected HTML

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Löschen";
    deleteButton.addEventListener("click", function () {
      list.splice(index, 1);
      if (list.length === 0) {
        delete todos[selectedDate];
      }
      saveTodos();
      showTodos();
      showMonth();
    });

    item.append(checkbox, text, deleteButton);
    todoList.appendChild(item);
  });
}

// Go one month forward or back (including year change)
function changeMonth(step) {
  shownMonth = shownMonth + step;
  if (shownMonth > 11) {
    shownMonth = 0;
    shownYear = shownYear + 1;
  } else if (shownMonth < 0) {
    shownMonth = 11;
    shownYear = shownYear - 1;
  }
  showMonth(step > 0 ? "next" : "previous");
}

document.getElementById("nextMonth").addEventListener("click", function () {
  changeMonth(1);
});
document.getElementById("previousMonth").addEventListener("click", function () {
  changeMonth(-1);
});

// Set the year directly
yearInput.addEventListener("change", function () {
  const newYear = parseInt(yearInput.value, 10);
  if (newYear >= 1000 && newYear <= 9999) {
    shownYear = newYear;
  }
  showMonth();
});

// Save a new to-do
todoForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (text === "") {
    todoMessage.textContent = "Bitte eine Pendenz eingeben.";
    todoInput.focus();
    return;
  }
  if (!selectedDate) {
    return;
  }
  if (!todos[selectedDate]) {
    todos[selectedDate] = [];
  }
  todos[selectedDate].push({ text: text, done: false });
  saveTodos();
  todoInput.value = "";
  todoMessage.textContent = "";
  showTodos();
  showMonth();
});

showMonth();
weekdayNames.forEach(function (name) {
  const cell = document.createElement("div");
  cell.textContent = name;
  weekdaysElement.appendChild(cell);
});

// Prüft einen Testfall und meldet das Ergebnis in der Browser-Konsole.
let passedSelfTests = 0;
let failedSelfTests = 0;

function runSelfTest(name, testFunction) {
  try {
    testFunction();
    passedSelfTests = passedSelfTests + 1;
    console.info("✅ Selbsttest bestanden: " + name);
  } catch (error) {
    failedSelfTests = failedSelfTests + 1;
    console.error("❌ Selbsttest fehlgeschlagen: " + name, error);
  }
}

function assertCondition(condition, errorMessage) {
  if (!condition) {
    throw new Error(errorMessage);
  }
}

function withRestoredCalendar(testFunction) {
  const previousYear = shownYear;
  const previousMonth = shownMonth;
  const previousSelectedDate = selectedDate;

  try {
    testFunction();
  } finally {
    shownYear = previousYear;
    shownMonth = previousMonth;
    selectedDate = previousSelectedDate;
    showMonth();
    showTodos();
  }
}

// Testdaten und sichtbare Eingaben werden nach jedem Pendenzen-Test zurückgesetzt.
function withTemporaryTodos(testFunction) {
  const previousTodos = todos;
  const vorherigerTestspeicher = speicherFuerSelbsttests;
  const previousYear = shownYear;
  const previousMonth = shownMonth;
  const previousSelectedDate = selectedDate;
  const previousInputValue = todoInput.value;
  const previousMessage = todoMessage.textContent;
  const previousFocus = document.activeElement;

  try {
    let gespeichertePendenzen = null;
    speicherFuerSelbsttests = {
      getItem: function () { return gespeichertePendenzen; },
      setItem: function (schluessel, wert) { gespeichertePendenzen = wert; }
    };
    todos = {};
    shownYear = 2026;
    shownMonth = 2;
    selectedDate = null;
    todoInput.value = "";
    todoMessage.textContent = "";
    testFunction();
  } finally {
    todos = previousTodos;
    speicherFuerSelbsttests = vorherigerTestspeicher;
    shownYear = previousYear;
    shownMonth = previousMonth;
    selectedDate = previousSelectedDate;
    todoInput.value = previousInputValue;
    todoMessage.textContent = previousMessage;
    showMonth();
    showTodos();

    if (previousFocus !== document.body && previousFocus.isConnected) {
      previousFocus.focus();
    } else if (todoInput === document.activeElement) {
      todoInput.blur();
    }
  }
}

runSelfTest("#1 Monatsansicht und Wochenstart", function () {
  const displayedWeekdays = Array.from(weekdaysElement.children, function (cell) {
    return cell.textContent;
  });
  const firstDayCellIndex = Array.from(daysElement.children).findIndex(function (cell) {
    return cell.classList.contains("day");
  });

  assertCondition(displayedWeekdays.join(",") === "Mo,Di,Mi,Do,Fr,Sa,So",
    "Die Wochentage werden nicht von Montag bis Sonntag angezeigt.");
  assertCondition(firstDayCellIndex === firstWeekday(shownYear, shownMonth),
    "Der erste Monatstag ist nicht unter dem passenden Wochentag angeordnet.");
  assertCondition(daysElement.querySelectorAll(".day").length === daysInMonth(shownYear, shownMonth),
    "Die Monatsansicht enthält nicht die richtige Anzahl Tage.");
});

runSelfTest("#2 Monatsnavigation und Animation", function () {
  withRestoredCalendar(function () {
    const currentUrl = window.location.href;
    document.getElementById("nextMonth").click();
    assertCondition(daysElement.classList.contains("from-right"),
      "Beim Vorwärtswechsel fehlt die Animation.");
    document.getElementById("previousMonth").click();
    assertCondition(daysElement.classList.contains("from-left"),
      "Beim Rückwärtswechsel fehlt die Animation.");
    assertCondition(window.location.href === currentUrl,
      "Die Monatsnavigation hat die Seite neu geladen.");
  });
});

runSelfTest("#3 Jahreswechsel im Dezember und Januar", function () {
  withRestoredCalendar(function () {
    shownYear = 2026;
    shownMonth = 11;
    showMonth();
    document.getElementById("nextMonth").click();
    assertCondition(shownYear === 2027 && shownMonth === 0,
      "Dezember wechselt nicht korrekt zu Januar des Folgejahres.");
    document.getElementById("previousMonth").click();
    assertCondition(shownYear === 2026 && shownMonth === 11,
      "Januar wechselt nicht korrekt zurück zu Dezember.");
  });
});

runSelfTest("#4 Jahresfeld", function () {
  withRestoredCalendar(function () {
    const previousMonth = shownMonth;
    yearInput.value = "2024";
    yearInput.dispatchEvent(new Event("change"));
    assertCondition(shownYear === 2024 && yearInput.value === "2024",
      "Das gültige Jahr wird nicht übernommen.");
    assertCondition(shownMonth === previousMonth,
      "Beim Ändern des Jahres hat sich der Monat unerwartet geändert.");
  });
});

runSelfTest("#5 Schaltjahr-Regeln", function () {
  withRestoredCalendar(function () {
    const expectedFebruaryDays = [
      { year: 2024, days: 29 },
      { year: 2023, days: 28 },
      { year: 1900, days: 28 },
      { year: 2000, days: 29 }
    ];

    expectedFebruaryDays.forEach(function (testCase) {
      shownYear = testCase.year;
      shownMonth = 1;
      showMonth();
      assertCondition(daysElement.querySelectorAll(".day").length === testCase.days,
        "Februar " + testCase.year + " hat nicht " + testCase.days + " Tage.");
    });
  });
});

runSelfTest("#6 Pendenz hinzufügen und speichern", function () {
  withTemporaryTodos(function () {
    showMonth();
    const dayFourteen = Array.from(daysElement.querySelectorAll(".day")).find(function (cell) {
      return cell.textContent === "14";
    });
    dayFourteen.click();
    todoInput.value = "  Testpendenz  ";
    todoForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));

    assertCondition(selectedDate === "2026-03-14",
      "Der ausgewählte Tag wird nicht korrekt übernommen.");
    assertCondition(todoList.textContent.includes("Testpendenz") &&
      todos[selectedDate][0].text === "Testpendenz",
      "Die Pendenz wird nicht angezeigt oder nicht getrimmt.");
    assertCondition(JSON.parse(speicherFuerSelbsttests.getItem("calendarTodos"))[selectedDate][0].text === "Testpendenz",
      "Die Pendenz wird nicht im Browserspeicher gespeichert.");
  });
});

runSelfTest("#7 Erledigt-Status speichern", function () {
  withTemporaryTodos(function () {
    selectedDate = "2026-03-14";
    todos[selectedDate] = [{ text: "Testpendenz", done: false }];
    showTodos();
    const checkbox = todoList.querySelector('input[type="checkbox"]');
    checkbox.checked = true;
    checkbox.dispatchEvent(new Event("change"));

    const storedTodos = JSON.parse(speicherFuerSelbsttests.getItem("calendarTodos"));
    assertCondition(todos[selectedDate][0].done === true &&
      storedTodos[selectedDate][0].done === true,
      "Der Erledigt-Status wird nicht gespeichert.");
  });
});

runSelfTest("#8 Letzte Pendenz löschen", function () {
  withTemporaryTodos(function () {
    selectedDate = "2026-03-14";
    todos[selectedDate] = [{ text: "Testpendenz", done: false }];
    showMonth();
    showTodos();
    todoList.querySelector("button").click();

    const storedTodos = JSON.parse(speicherFuerSelbsttests.getItem("calendarTodos"));
    const dayFourteen = Array.from(daysElement.querySelectorAll(".day")).find(function (cell) {
      return cell.textContent === "14";
    });
    assertCondition(!todos[selectedDate] && !storedTodos[selectedDate] &&
      !dayFourteen.classList.contains("has-todos"),
      "Die letzte Pendenz oder ihre Kalendermarkierung wurde nicht entfernt.");
  });
});

runSelfTest("R1 Leere und weisse Pendenz", function () {
  withTemporaryTodos(function () {
    selectedDate = "2026-03-14";
    showTodos();
    ["", "   "].forEach(function (inputValue) {
      todoInput.value = inputValue;
      todoForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      assertCondition(todoMessage.textContent === "Bitte eine Pendenz eingeben." &&
        !todos[selectedDate],
        "Eine leere Pendenz wird nicht verständlich abgewiesen.");
    });
  });
});

runSelfTest("R2 Ungültiges Jahresfeld", function () {
  withRestoredCalendar(function () {
    const previousYear = shownYear;
    const previousMonth = shownMonth;
    ["999", ""].forEach(function (inputValue) {
      yearInput.value = inputValue;
      yearInput.dispatchEvent(new Event("change"));
      assertCondition(shownYear === previousYear && shownMonth === previousMonth &&
        yearInput.value === String(previousYear),
        "Ein ungültiges Jahr hat den Kalenderzustand verändert.");
    });
  });
});

runSelfTest("R3 Monatsende und auswählbarer letzter Tag", function () {
  withRestoredCalendar(function () {
    shownYear = 2024;
    shownMonth = 1;
    showMonth();
    assertCondition(daysElement.querySelectorAll(".day").length === 29,
      "Der Februar 2024 enthält nicht 29 Tage.");
    Array.from(daysElement.querySelectorAll(".day")).pop().click();
    assertCondition(selectedDate === "2024-02-29",
      "Der letzte Februartag ist nicht auswählbar.");

    shownYear = 2026;
    shownMonth = 3;
    showMonth();
    const dayCells = daysElement.querySelectorAll(".day");
    assertCondition(dayCells.length === 30 &&
      !Array.from(dayCells).some(function (cell) { return cell.textContent === "31"; }),
      "Der 30-Tage-Monat enthält eine falsche Tagesanzahl.");
    dayCells[dayCells.length - 1].click();
    assertCondition(selectedDate === "2026-04-30",
      "Der letzte Tag eines 30-Tage-Monats ist nicht auswählbar.");
  });
});

runSelfTest("R4 Doppelklick auf Monatsnavigation", function () {
  withRestoredCalendar(function () {
    shownYear = 2026;
    shownMonth = 11;
    showMonth();
    document.getElementById("nextMonth").click();
    document.getElementById("nextMonth").click();
    assertCondition(shownYear === 2027 && shownMonth === 1,
      "Ein Doppelklick führt nicht genau zwei Monate weiter.");
  });
});

console.info("Kalender-Selbsttests abgeschlossen: " + passedSelfTests +
  " bestanden, " + failedSelfTests + " fehlgeschlagen.");
