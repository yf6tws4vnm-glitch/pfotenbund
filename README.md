# Pfotenbund

Ein 3D-Anime-Rollenspiel für den Browser: Monster sammeln, anfreunden, verschmelzen – mit den eigenen Haustieren im Team und auf Wunsch zu zweit.

- **Sechs Inseln**, fünf Wächter, 35 Monsterarten, Turniere, Laden, Monsterbuch
- **Koop überall:** Ein Gerät öffnet einen Raum, das andere gibt den sechsstelligen Code ein. Gemeinsam erkunden und kämpfen, Monster tauschen, Freundschaftsduell, gemeinsame Verschmelzung.
- **Tier-Werkstatt:** eigene Katzen, Hunde und Hasen nach Foto bauen
- Läuft auf iPhone, Android und Computer, hochkant und quer, nach dem ersten Laden auch ohne Netz (allein)

## Technik

Kein Build, keine Abhängigkeiten außer [three.js](https://threejs.org) r186 (MIT, liegt in `vendor/`). Alle Figuren, Pflanzen, Klänge und Melodien entstehen im Code.

| Datei | Aufgabe |
|---|---|
| `js/daten.js` | Monster, Fähigkeiten, Inseln, Texte |
| `js/regeln.js` | Kampfregeln ohne Darstellung, Prüfung fremder Daten |
| `js/form.js`, `js/arten.js` | Figuren aus Rezepten (weiche Formen → Netz → Skelett) |
| `js/welt.js` | Inseln, Himmel, Pflanzen, Effekte |
| `js/netz.js` | Direktverbindung zweier Geräte (WebRTC) |
| `js/koop.js` | gemeinsames Spielen, Tausch, Duell, Verschmelzung |
| `js/spiel.js` | Ablauf, Steuerung, Spielstand |
| `pruefung/` | Prüfhilfen: Balance, Figurengalerie, Inselansicht, Durchlauf |

Lokal starten: `python3 -m http.server 8791` im Ordner, dann `http://localhost:8791` öffnen.

## Koop und Datenschutz

Den Verbindungsaufbau vermittelt der öffentliche Dienst von [PeerJS](https://peerjs.com); ein STUN-Dienst von Cloudflare nennt jedem Gerät seine Internetadresse. Beide sehen nur Raumcode und Internetadressen. Spielnamen, Spielstand und Fotos eigener Tiere gehen verschlüsselt direkt von Gerät zu Gerät. Der Spielstand liegt nur im Browser des jeweiligen Geräts. Es gibt kein Relais: In manchen Mobilfunk- oder Firmennetzen kommt keine Verbindung zustande, dann hilft WLAN.
