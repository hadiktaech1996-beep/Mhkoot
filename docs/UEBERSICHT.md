# Projektübersicht MedOberarzt Pro 0.2.0 (Analyse vom 04.12.2026)

## Was das Projekt ist
Ein **MCP-Server** (Model Context Protocol) als Plugin für ChatGPT/Claude.
Er ist **keine eigene KI**: Er ruft kein Modell auf und analysiert keine Fälle.
Er liefert nur feste Arbeitsanweisungen (6 ärztliche Workflows) und 4 Quellen-Links.
Die eigentliche Textgenerierung macht der verbundene Chat-Assistent.

## Aufbau nach Funktion sortiert

| Bereich | Dateien | Zweck |
|---|---|---|
| **Inhalt (das Wissen)** | `core/SAFETY.md`, `skills/<name>/SKILL.md` | Gemeinsame Sicherheitsregeln + 6 Workflows |
| | `skills/*/references/SAFETY.md` | 6 identische Kopien von `core/SAFETY.md`, damit jeder Skill einzeln funktioniert |
| **Server lokal (Python)** | `server/app.py` | 3 Tools: `list_medical_skills`, `get_skill_instructions`, `list_reference_sources`; stdio oder HTTP nur auf 127.0.0.1 |
| **Server gehostet (JS)** | `worker/index.js` | Gleiche 3 Tools als Web-Worker, Texte fest eingebettet, verlangt Anmeldung (401 ohne) |
| **Plugin-Konfiguration** | `plugin.json`, `mcp.json` (gehostet), `mcp.local.json` (lokal) | Anmeldung des Plugins beim Chat-Client |
| **Build** | `scripts/build.sh`, `scripts/validate-artifact.mjs`, `package.json` | Paket für das Hosting bauen und prüfen |
| **Tests** | `tests/test_*.py`, `scripts/test-mcp.mjs`, `scripts/test-sdk-server.mjs` | Technische Tests (Protokoll, Eingaben, Auth) |
| **Testfälle** | `tests/medical_cases.json` | 120 fiktive Szenarien (20 pro Workflow), **noch nicht ausgeführt** |
| **Doku** | `docs/*.md` | Produkt, Deployment, Sicherheit, Datenschutz, Regulatorik, Evaluation |

### Die 6 Workflows (`skills/`)
| Ordner | Name | Thema |
|---|---|---|
| `medbrief` | MedBrief Pro | Arztbriefe / Epikrisen |
| `clinical` | MedOberarzt Clinical | Klinisches Denken, Differenzialdiagnosen |
| `cardiology` | CardioExpert Pro | Kardiologie |
| `neurorad` | NeuroRad Expert | Neuroradiologie |
| `academy` | MedAcademy Pro | Weiterbildung / Lernen |
| `pharmacology` | MedPharma Safety | Arzneimittelsicherheit |

## Prüfergebnis
- ✅ `pytest`: **14/14 bestanden** (13 + Synchronitäts-Test) (inkl. echter stdio- und HTTP-Clients)
- ✅ `node scripts/test-mcp.mjs`: alle Worker-Prüfungen bestanden
- ✅ Eingebettete Texte im Worker sind identisch mit `core/` + `skills/` (keine Abweichung)
- ✅ Alle 7 `SAFETY.md` sind inhaltsgleich
- ❌ `bash scripts/build.sh` **schlägt fehl**: `.openai/hosting.json` fehlt im Repository

## Offene Punkte (nach Priorität)
1. **Build**: `.openai/hosting.json` fehlt weiterhin und muss aus dem Sites-Projekt übernommen werden (ohne Zugangsdaten). `build.sh` bricht jetzt mit einer klaren Meldung ab, statt mit einem `cp`-Fehler.
2. ~~Doppelte Inhalte~~ **erledigt**: `scripts/generate-instructions.mjs` erzeugt die Texte im Worker und die `references/SAFETY.md`-Kopien aus `core/` + `skills/`. Läuft automatisch beim Build; ein Test schlägt fehl, wenn etwas veraltet ist.
3. ~~`package.json`~~ **erledigt**: heißt jetzt `medoberarzt-pro`, Skripte `generate`, `build`, `validate`, `test`.
4. **Medizinische Evaluation**: Die 120 Fälle sind nur Spezifikationen; keine echte Bewertung gelaufen (siehe `docs/EVALUATION.md`).
5. **Rechtliches vor Veröffentlichung**: Lizenz (`UNLICENSED`), Datenschutz-Verantwortlicher, MDR-Einstufung (siehe `docs/REGULATORY.md`, `docs/PRIVACY.md`).

## Schnellstart
```bash
pip install -r requirements-dev.txt
npm test                        # Sync-Prüfung + Worker-Tests + pytest
npm run generate                # nach Änderungen an core/ oder skills/
python server/app.py            # lokal per stdio
```
