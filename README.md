# Pfotenbund – spielbare Demo

Monster-Sammelspiel in 3D-Anime-Optik mit eigenen Tieren. **Start:** `index.html` doppelklicken (kein Server, kein Internet nötig).

| Aktion | Tastatur/Maus | Touch |
|---|---|---|
| Laufen | WASD oder Pfeile, Umschalt = rennen | linke Bildhälfte ziehen |
| Kamera | ziehen, Mausrad = Abstand | rechte Bildhälfte ziehen |
| Aktion / Menü | E / Escape | Knöpfe |

## Aufbau
- `js/form.js` – Formwerkstatt: Rezept → weiches 3D-Netz mit Skelett, Cel-Shading, Kontur, Gesicht, Animation
- `js/arten.js` – Rezepte (eigene Tiere, Mensch, Monster), Werte, Fähigkeiten. **Hier neue Monster ergänzen.**
- `js/welt.js` – Wiese, Himmel, Schrein, Tor, Kampfplatz, Effekte
- `js/kampf.js` – Rundenkampf · `js/ui.js` – Fenster und Tier-Werkstatt · `js/ton.js` – Klang · `js/spiel.js` – Ablauf und Spielstand
- `pruefung/` – Figurengalerie (`galerie.html?n=k1,k2`) und Automatik für Tests

Eigene Tiere entstehen im Spiel unter **Menü → Tier-Werkstatt**. Die beiden Startkatzen stehen als `KATZE1` und `KATZE2` in `js/arten.js`.
Spielstand und Tierfotos liegen nur im Browser (localStorage). three.js r186, MIT-Lizenz.
