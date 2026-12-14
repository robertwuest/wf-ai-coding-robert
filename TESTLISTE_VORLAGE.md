# Testliste – Kalender

> Aus jedem Akzeptanzkriterium wird mindestens ein Testfall. Dazu kommen die Randfälle.
> Vor jedem Merge und vor der Präsentation einmal komplett durchgehen – Konsole offen (F12).
> Die Selbsttests laufen bei jedem Laden der Seite. Ergebnisse und Fehler erscheinen in der Browser-Konsole.

| # | Wenn ich … (Eingabe / Aktion) | … dann erwarte ich | Ergebnis ✅ / ❌ | Datum |
|---|---|---|---|---|
| 1 | die Kalenderseite öffne | den aktuellen Monat mit den Wochentagen Montag bis Sonntag und korrekt angeordneten Tagen | ✅ | 14.12.2026 |
| 2 | auf «Nächster Monat» oder «Vorheriger Monat» klicke | der angezeigte Monat wechselt ohne Seiten-Reload; die Ansicht wird animiert | ✅ | 14.12.2026 |
| 3 | vom Dezember zum Januar und wieder zurück wechsle | Monat und Jahr korrekt umspringen | ✅ | 14.12.2026 |
| 4 | im Jahresfeld ein gültiges Jahr eingebe | derselbe Monat im gewählten Jahr erscheint | ✅ | 14.12.2026 |
| 5 | Februar 2024, 2023, 1900 und 2000 ansehe | Februar hat der Reihe nach 29, 28, 28 und 29 Tage | ✅ | 14.12.2026 |
| 6 | einen Tag auswähle und eine Pendenz mit Leerzeichen am Rand hinzufüge | die Pendenz erscheint nur bei diesem Datum und ohne Rand-Leerzeichen | ✅ | 14.12.2026 |
| 7 | eine Pendenz als erledigt markiere und die Seite neu lade | sie bleibt gespeichert und als erledigt markiert | ✅ | 14.12.2026 |
| 8 | die letzte Pendenz eines Tages lösche | sie verschwindet aus der Liste und die Markierung im Kalender verschwindet | ✅ | 14.12.2026 |

## Randfälle (mindestens drei)
| # | Randfall | erwartet | ✅ / ❌ |
|---|---|---|---|
| R1 | eine Pendenz leer oder nur mit Leerzeichen absende | ein verständlicher Hinweis erscheint; es wird kein leerer Eintrag gespeichert | ✅ |
| R2 | im Jahresfeld einen ungültigen Wert eingebe | das letzte gültige Jahr und der Monat bleiben angezeigt | ✅ |
| R3 | Februar sowie einen Monat mit 30 Tagen ansehe | es erscheinen nur die gültigen Monatstage; der letzte Tag ist auswählbar | ✅ |
| R4 | zweimal schnell auf «Nächster Monat» klicke | genau zwei Monate weiter erscheint die richtige Monats- und Jahresanzeige | ✅ |
