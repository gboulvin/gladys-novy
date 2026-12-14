# Novy

Novy-Dunstabzugshauben: Stufe, Licht und Timer per Funk (RF)

Novy-Hauben werden über eine 433-MHz-Fernbedienung gesteuert. Gladys kann nicht selbst per Funk senden: Diese Integration schickt jeden Befehl über Ihr lokales Netzwerk an eine **RF-Bridge** (z. B. ein ESP32 mit 433-MHz-Sender), die den Novy-Code sendet. Nichts verlässt Ihr Heimnetz.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Novy** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Tragen Sie die **URL der RF-Bridge** ein (z. B. `http://192.168.1.50`), speichern Sie und nutzen Sie **RF-Bridge testen**. Die Integration sendet `POST <url>/command` mit dem JSON-Body `{"device": "novy", "command": "..."}`; der Befehl ist `light`, `speed_0` bis `speed_4` oder `timer`. Ihre Bridge muss diese in Novy-RF-Codes umsetzen.

## Verwendung

Starten Sie eine Suche und fügen Sie das Gerät **Novy cooker hood** hinzu: Licht, Lüfterstufe (0 bis 4) und eine Timer-Taste. Funk ist einseitig: Die Haube meldet ihren Zustand nie, angezeigt wird der zuletzt von Gladys gesendete Wert. Die Fernbedienung hat nur eine Licht-Umschalttaste; bei Nutzung der Original-Fernbedienung kann die Anzeige abweichen.

## Szenen und Dashboards

- Auslöser: _Haubenstufe geändert_ und _Haubentimer gestartet_ (wenn der Befehl von Gladys kommt).
- Aktionen: _Haubenstufe setzen_, _Haubenlicht setzen_, _Haubentimer starten_.
- Widget: _Novy-Haube_ zeigt Stufe und Licht und bietet Tasten für Licht, Boost, Timer und Aus.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-novy/issues).
