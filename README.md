# Pawbound

Ein düsteres 3D-Anime-Rollenspiel für den Browser: Monster sammeln, anfreunden, verschmelzen – mit den eigenen Haustieren im Team und auf Wunsch zu zweit.

**Ton:** schwarzer, derber Humor, Tod und Blut. Blut lässt sich im Menü abschalten.

- **Sechs Inseln, das Dorf Lindental, darunter die Totenstadt Unterlinden, draußen im Nebel Kielholm und unter dem Vulkan Schlackenheim**, fünf Wächter, drei Enden: Erlösen oder anketten, und am Schluss die Rechnung
- **62 Monsterarten** im Pfotenbuch, darunter acht Legenden mit eigenen Rätseln, dazu Entwicklungen, Eier, Schwärme und schillernde Exemplare
- **Dorfleben:** Bewohner mit Tagesablauf, Aufträge, Angeln, Reiten, Läden, Händler auf jeder Insel und ein Wanderhändler
- **Unterlinden:** Kneipe, Amt für Abgänge, Würfeltisch, Briefe der Toten an ihre Familien und „Der Abstieg“: Kämpfe ohne Heilung, aufhören oder alles verlieren
- **Kielholm:** eine Stadt aus gestrandeten Schiffen. Alle halbe Stunde geschieht ein neuer Mord: Tatort untersuchen, sieben Verdächtige befragen, richtig anklagen. Dazu Krabbenrennen, Strandgut und ein Leuchtfeuer, über das du entscheidest. Zu zweit führt ihr ein gemeinsames Notizbuch.
- **Schlackenheim:** eine Bergbaustadt, die nie die Sonne gesehen hat. Unter Tage schürfst du nach Erz, während Grubengas und eine mürbe Decke warten. Die Schmiedin macht daraus elf Anhänger, das Lohnbüro zieht dir die Luft ab, und in Schacht 9 klopft es seit vierzig Jahren.
- **Der Platz kämpft mit:** neun gestaltete Kampfplätze mit eigener Regel. In Runde 2, 5, 8 … spritzt Lava, kommt die Flut, beißt etwas durchs Eis oder mischt sich das Publikum ein – mit Vorwarnung und für beide Seiten
- **Kopfgeld:** 15 entlaufene Tote mit Eigenarten (Dornen, Blutdurst, Untot …) auf allen Inseln, Totenmarken und dauerhafte Verträge beim Amt
- **Koop überall:** Ein Gerät öffnet einen Raum, das andere gibt den sechsstelligen Code ein. Gemeinsam erkunden und kämpfen, tauschen und handeln, Freundschaftsduell, gemeinsame Verschmelzung.
- **Charakterhalle:** bis zu sechs Charaktere, männlich oder weiblich, jede Frisur für jeden Körper, dazu Kopfbedeckungen und Male
- **Ein Tier zu Beginn:** du wählst eine der beiden Katzen oder baust in der Tier-Werkstatt dein eigenes (Katze, Hund oder Hase, auf Wunsch nach Foto). Mit jedem besiegten Wächter darf ein weiteres dazukommen
- Läuft auf iPhone, Android und Computer, hochkant und quer, nach dem ersten Laden auch ohne Netz (allein)

## Steuerung

| | Handy | Tastatur | Controller |
|---|---|---|---|
| Laufen | linke Bildhälfte ziehen oder Steuerkreuz | WASD, Pfeile | linker Stick |
| Umsehen | rechte Bildhälfte ziehen | Maus ziehen | rechter Stick |
| Ansprechen, bestätigen, springen | A | E, Eingabe, Leertaste | A |
| Zurück, rennen | B (halten: rennen, tippen: Dauerlauf) | Esc, Umschalt | B |

Ton, Grafik, Kampftempo, Blut und Kamera stehen im Menü unter „Einstellungen“.

## Reaktionen

Ein Elementangriff hinterlässt für zwei Runden eine Spur (nass, angesengt, eiskalt …). Trifft danach ein anderes Element dasselbe Ziel, löst das eine von 14 Reaktionen aus: Wasser und Eis frieren fest, Feuer und Natur ergeben einen Scheiterhaufen. Im Kampf sind passende Fähigkeiten golden umrandet. Fehlt ein Element, hilft ein Spurglas von Doktor Moder am Hafen. Zu zweit ausgelöst wirken Reaktionen stärker. Vorsicht: Gegner können es auch.

## Technik

Kein Build, keine Abhängigkeiten außer [three.js](https://threejs.org) r186 (MIT, liegt in `vendor/`). Alle Figuren, Pflanzen, Klänge und Melodien entstehen im Code.

| Datei | Aufgabe |
|---|---|
| `js/daten.js` | Monster, Fähigkeiten, Inseln, Texte |
| `js/regeln.js` | Kampfregeln ohne Darstellung, Prüfung fremder Daten |
| `js/reaktion.js`, `js/reakschau.js` | 14 Elementreaktionen: Daten und ihr Schauspiel |
| `js/leichenschau.js` | Doktor Moder, Sterbebuch, Spurgläser |
| `js/form.js`, `js/arten.js` | Figuren aus Rezepten (weiche Formen → Netz → Skelett) |
| `js/welt.js` | Inseln, Himmel, Pflanzen, Effekte |
| `js/arenen.js` | Kampfplätze: Böden, Umgebung, Zuschauer und das Schauspiel der Platzregeln |
| `js/netz.js` | Direktverbindung zweier Geräte (WebRTC) |
| `js/koop.js` | gemeinsames Spielen, Tausch, Duell, Verschmelzung |
| `js/geschichte.js`, `js/duester.js` | Geschichte, Zählbuch, Entscheidungen, Enden, düstere Orte |
| `js/dorf.js`, `js/leben.js` | Lindental mit Tagesablauf, Tiere, Reisende |
| `js/unterlinden.js` | die Stadt unter dem offenen Grab, Briefe, Abstieg, Einundzwanzig |
| `js/kielholm.js`, `js/mordfall.js` | die Stadt aus Schiffen; Mordfälle mit immer genau einer Lösung |
| `js/schlacke.js`, `js/schlackenheim.js`, `js/stollen.js`, `js/bergtiere.js` | die Bergbaustadt: Bauten, Bewohner und Geschichte, Schürfen und Anhänger, Tiere von unter Tage |
| `js/kopfgeld.js` | Steckbriefe, Eigenarten, Totenmarken, Verträge |
| `js/licht.js` | Lichtkarte: Laternen, Fenster, Feuer und Lava beleuchten die Umgebung; Fackeln |
| `js/legenden.js`, `js/markt.js`, `js/lexikon.js` | Legenden, Händler, Pfotenbuch |
| `js/abenteuer.js` | Angeln, Reiten, Eier, Herausforderer, Tauschhof |
| `js/tasten.js`, `js/einstellungen.js` | A/B-Tasten, Steuerkreuz, Controller, Einstellungen |
| `js/spiel.js` | Ablauf, Steuerung, Spielstand |
| `pruefung/` | Prüfhilfen: Balance, Figurengalerie, Inselansicht, Durchlauf |

Lokal starten: `python3 -m http.server 8791` im Ordner, dann `http://localhost:8791` öffnen.

## Koop und Datenschutz

Den Verbindungsaufbau vermittelt der öffentliche Dienst von [PeerJS](https://peerjs.com); ein STUN-Dienst von Cloudflare nennt jedem Gerät seine Internetadresse. Beide sehen nur Raumcode und Internetadressen. Spielnamen, Spielstand und Fotos eigener Tiere gehen verschlüsselt direkt von Gerät zu Gerät. Der Spielstand liegt nur im Browser des jeweiligen Geräts. Es gibt kein Relais: In manchen Mobilfunk- oder Firmennetzen kommt keine Verbindung zustande, dann hilft WLAN.
