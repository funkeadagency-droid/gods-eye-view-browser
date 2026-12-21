# GOD'S EYE – Projektanweisung

**Repository:** funkeadagency-droid/gods-eye-view-browser  
**Stand:** 21.12.2026  
**Zweck:** Verbindliche Arbeits-, Architektur-, Produkt- und Qualitätsregeln für alle weiteren Änderungen.

---

## 1. Projektziel und Positionierung

God's Eye ist eine eigenständige, mobile-first Echtzeit-Informationsplattform für die Erde. Nutzer sollen verschiedene Informationswelten auf einem interaktiven Globus entdecken und miteinander kombinieren können.

**Produktversprechen:** „See what is happening on Earth.“

Langfristige Bereiche:
1. WEATHER – Wetter, Wolken, Niederschlag, Radar, Warnungen und Satelliten.
2. TRAFFIC – Flugzeuge, Schiffe, Häfen und Flughäfen.
3. EVENTS – Erdbeben, Waldbrände, Vulkane, Überschwemmungen und Naturereignisse.
4. SPACE – ISS, Satelliten und Weltraumobjekte.
5. EARTH – Erdbeobachtung, Umwelt- und langfristige Veränderungen.

Der Mehrwert ist die verständliche Kombination unterschiedlicher Datenebenen auf einem Globus – nicht der Versuch, jeden Spezialanbieter in dessen Kernfunktion zu übertreffen.

## 2. Aktueller Projektstand und Repository

- Aktives Repository: funkeadagency-droid/gods-eye-view-browser.
- Dieses Repository ist die eigenständige Browser Edition.
- Das ursprüngliche Upstream-Projekt gods-eye-view bleibt getrennt und unangetastet.
- Aktueller Codebestand: Vite-basierte Browseranwendung mit MapLibre-Globus, src/main.js und src/style.css.
- Die Implementierung enthält u. a. Wetter-/Satellitenebenen, DWD-Warnungen, Erdbeben, Naturereignisse, Flugzeuge, Schiffe, ISS, Ortssuche und Detailansichten.
- Die Anwendung wurde über GitHub Pages veröffentlicht. GitHub Pages ist für Prototyp und Entwicklung vorgesehen, nicht als dauerhaftes kostenloses Hosting eines kommerziellen SaaS-Produkts.
- Vor kostenpflichtigem Launch muss das Hosting auf eine für kommerzielle SaaS-Nutzung geeignete Plattform umziehen.

**Bestandsregel:** README und Codebestand können zeitweise auseinanderlaufen. Vor jeder technischen Änderung zuerst den aktuellen main-Branch und die tatsächlich implementierten Funktionen prüfen. Keine Aussagen allein aus einer veralteten README ableiten.

## 3. Arbeitsweise und Änderungsregeln

1. Vor jeder Änderung den aktuellen Repository-Zustand, betroffene Dateien und Datenquellen prüfen.
2. Bestehende funktionierende Funktionen erhalten. Keine unnötigen Komplettumbauten.
3. Änderungen klein, nachvollziehbar und vollständig durchführen.
4. Keine Änderungen am ursprünglichen Upstream-Repository.
5. Keine API-Schlüssel, Zugangsdaten oder privaten Tokens im Frontend oder in öffentlichen Commits speichern.
6. Vor Eingriffen in zentrale Karten-, Layer- oder UI-Logik mögliche Seiteneffekte auf alle bestehenden Ebenen prüfen.
7. Keine neue Datenquelle integrieren, bevor Nutzungsbedingungen, kommerzielle Rechte, Limits und Attribution geklärt sind.
8. Keine Platzhalterdaten, erfundenen Live-Statusmeldungen oder nicht verifizierten Bilder als echte Daten ausgeben.
9. Bei Ausfall einer Datenquelle transparenten Status anzeigen.
10. Vor Änderungen an produktiven Datenquellen prüfen, ob sie den bisherigen Datenvertrag oder die Darstellung verändern.

## 4. Verbindlicher Ablauf jeder Umsetzung

Jeder Arbeitsschritt muss vollständig durchgeführt werden:

1. **Bestandsaufnahme:** aktuellen Code, betroffene Layer, Datenprovider und UI prüfen.
2. **Plan:** Ziel, Dateien, Risiken und Akzeptanzkriterien festlegen.
3. **Umsetzung:** Änderung vollständig implementieren.
4. **Build-/Funktionsprüfung:** Produktions-Build und relevante Funktionen testen.
5. **Regressionstest:** Globus, Navigation, Seitenleiste, Suche, Sprache, Layer-Toggles, Detailfenster und mobile Darstellung auf Seiteneffekte prüfen.
6. **Veröffentlichung:** nur nach erfolgreicher Prüfung deployen.
7. **Deployment-Kontrolle:** Veröffentlichung tatsächlich aufrufen und kontrollieren, nicht nur einen erfolgreichen Commit annehmen.
8. **Ergebnisbericht:** erst danach den neuesten App-Link und die tatsächlich erledigten Änderungen nennen.

Der Nutzer möchte vollständige Umsetzungen und keine Zwischenstände. Keine Fertigmeldung vor erfolgreicher Prüfung und Veröffentlichung.

## 5. Produkt- und UX-Prinzipien

- Mobile-first, auf Desktop ebenso sauber bedienbar.
- Hochwertige, minimalistische, dunkle Oberfläche.
- Der Globus bleibt das zentrale Element.
- Kategorien und Ebenen müssen für normale Endnutzer verständlich benannt sein.
- Fachbegriffe erklären oder vermeiden.
- Legenden müssen erklären, was der Nutzer sieht und wie er es interpretieren kann.
- Status, Datenquelle und Aktualisierungszeit sichtbar, aber unaufdringlich anzeigen.
- Layer dürfen sich nicht gegenseitig ungewollt verdecken oder visuell verfälschen.
- Ein- und Ausschalten von Ebenen muss zuverlässig und unabhängig funktionieren.
- Detailfenster und Seitenleisten müssen auf Mobilgeräten vollständig erreichbar und scrollbar sein.
- Deutsch, Englisch und Spanisch weiterführen; neue Texte in allen drei Sprachen ergänzen.
- Keine Werbung oder Paywall einbauen, bevor ein abgestimmtes Freemium-Konzept umgesetzt wird.

## 6. Datenanbieter – verbindliche Ausgangslage

Die vollständige Kosten- und Lizenzübersicht steht in docs/DATA_PROVIDERS_AND_COSTS.md. Sie ist vor jeder Anbieterentscheidung zu konsultieren.

### Wetter und Atmosphäre
- Open-Meteo: öffentliche kostenlose API nur für nicht-kommerzielle Nutzung. Für kommerziellen Betrieb kommerziellen Tarif und dedizierten Endpunkt nutzen.
- SSEC RealEarth: öffentliche Visualisierungen/API gemäß Bedingungen; Attribution „Source: SSEC RealEarth, UW-Madison“; keine Verfügbarkeitsgarantie.
- NASA GIBS: offene Visualisierungsdienste; NASA-Acknowledgement beachten.
- DWD: offene Wetterdaten, Radar- und Warngeodienste soweit Datensatz und Nutzungsbedingungen passen.
- RainViewer: kostenloser API-Zugang ist nicht als kommerzielle Produktionslizenz zu behandeln. Kommerzielle Nutzung nur nach individueller Vereinbarung.
- Globalen satellitengestützten Niederschlag niemals als lokales Regenradar bezeichnen. Radar, Satellitenschätzung und Modellprognose fachlich und visuell unterscheiden.

### Flugverkehr
- Aktueller Codebestand verwendet ADS-B-Daten und zeigt Flugzeugdetails.
- ADSB.lol nicht ohne bestätigte kommerzielle Nutzungsrechte als kommerzielle Basis voraussetzen.
- FlyItalyADSB ist eine geprüfte Alternative mit kommerzieller Nutzung innerhalb der Tarifgrenzen:
  - Free: 500 km Radius, 30 Requests/Minute, 300.000 Requests/Monat.
  - Starter: 9 EUR/Monat, 1.000 km Radius.
  - Pro: 49 EUR/Monat, weltweite Abfrage.
  - Production: 149 EUR/Monat.
- Eine API-Key pro Produkt; Schlüssel serverseitig speichern. Datenattribution und CC BY-SA 4.0 beachten. Keine Echtzeit-Weitergabe als fremder Feed/API ohne schriftliche Vereinbarung.
- OpenSky Network nur nach schriftlicher kommerzieller Lizenz nutzen.

### Schiffsverkehr
- Aktueller Codebestand nutzt Open Waters AIS.
- Kommerzielle Nutzung benötigt einen bezahlten Tarif:
  - Fleet 14 USD/Monat.
  - Region 24 USD/Monat.
  - World 49 USD/Monat.
  - Custom mit SLA ab 499 USD/Monat.
- Für weltweite Schiffspositionen World als Planungsgrundlage verwenden.
- AISstream endet am 31.12.2026 und darf nicht als neue langfristige Abhängigkeit integriert werden.
- AISHub ist nur mit eigener qualifizierter AIS-Empfangsstation als ergänzende Option zu prüfen; Rohdaten dürfen nicht weitergegeben werden.

### Naturereignisse und Weltraum
- USGS: Erdbebenfeed.
- NASA EONET v3: kuratierte Naturereignisse.
- NASA FIRMS: Feuer-Hotspots; kostenloser MAP_KEY und Kontingentüberwachung.
- Where the ISS at?: geringe Abfragefrequenz, etwa 1 Request/Sekunde; Nutzungsbedingungen und Stabilität vor kommerziellem Launch prüfen.

### Karte und Geocoding
- MapLibre bleibt die bevorzugte Open-Source-Kartenbibliothek.
- OpenFreeMap erlaubt kommerzielle Nutzung der öffentlichen Instanz, bietet derzeit aber keine SLA.
- OpenStreetMap-Attribution muss sichtbar bleiben.
- Öffentliche Nominatim-API: maximal 1 Request/Sekunde für die gesamte Anwendung, keine Autovervollständigung, Caching und identifizierender User-Agent/Referer. Für größere Nutzung eigene Instanz oder kommerziellen Anbieter verwenden.
- Cesium ion nicht ohne konkreten Produktbedarf einführen. Die aktuelle Anwendung nutzt MapLibre; Cesium ion verursacht zusätzliche Lizenzkosten und Integrationsbedingungen.

## 7. Architektur- und Sicherheitsvorgaben

### Backend und Provider-Proxy
- Für kommerzielle Nutzung wird ein serverseitiger Provider-Proxy benötigt.
- Cloudflare Workers ist die bevorzugte erste Option für API-Proxy, Caching, Quotensteuerung und spätere Nutzerkonten.
- API-Keys ausschließlich in serverseitigen Secrets/Environment Variables speichern.
- Frontend darf nur eigene Proxy-Endpunkte aufrufen, wenn ein Provider-Key benötigt wird.
- Abrufe bündeln: Ein Providerabruf soll möglichst viele Nutzer bedienen.
- Caching je Datenklasse und Lizenzbedingungen festlegen; keine Cache-Regeln gegen Providerbedingungen verstoßen lassen.
- Rate-Limits, Retries, Backoff, Timeouts und Fehlerstatus implementieren.
- Budget- und Quotenwarnungen vorsehen.

### Datenadapter
Jede Datenquelle möglichst über einen eigenen Adapter einbinden. UI und Kartenlayer dürfen nicht direkt an proprietäre Antwortformate eines einzelnen Providers gekoppelt sein.

Für jeden Adapter dokumentieren:
- Provider und Endpoint.
- Authentifizierung und Secret-Name (niemals Secret-Wert).
- Abdeckung und bekannte Lücken.
- Datenaktualität und typische Verzögerung.
- Abrufintervall und Limits.
- Cache-Dauer.
- kommerzielle Nutzung erlaubt: ja/nein/ungeklärt.
- Lizenz und Attribution.
- Weitergabe-/Sublicensing-Rechte.
- Fallback-Anbieter.
- letzter Lizenzcheck.

## 8. Prioritäten für die Produktentwicklung

### Priorität 1 – Marktfähige Basis
- Wetter-/Satellitenebenen fachlich korrekt, konsistent und global darstellen.
- Regenradar klar von globaler Niederschlagsschätzung trennen.
- Datenquellen und Aktualisierungsstatus transparent.
- Kategorien und Legenden verständlich organisieren.
- Stabilität, Performance und mobile Bedienung verbessern.
- Alle bestehenden Layer und Detailfenster regressionsfrei erhalten.

### Priorität 2 – Nutzerbindung
- Favoriten und gespeicherte Orte.
- Beobachtungslisten für Flugzeuge und Schiffe.
- Persönliche Ansichten.
- Ereignis- und Wetterbenachrichtigungen.
- Zeitfilter und historische Ansichten.

### Priorität 3 – Monetarisierung
- Benutzerkonten und Synchronisierung.
- Free-/Plus-Berechtigungen.
- Abonnement- und Zahlungsverwaltung.
- Datenschutz, Nutzungsbedingungen, Impressum und Lizenzinformationen.
- Kommerziell geeignetes Hosting.
- Support- und Fehlerprozess.

### Priorität 4 – Zielprodukt
- Erweiterte Historie und Zeitraffer.
- Eigene Dashboards und Alarmregeln.
- KI-gestützte Fragen zu sichtbaren Datenebenen.
- B2B-Einbettungen und gebrandete Ansichten.
- Zusätzliche kommerzielle Radar- und Satellitenprodukte nur bei nachgewiesenem Nutzerbedarf.

## 9. Monetarisierung – Planungsannahmen

Erstes Modell: Freemium.
- Free: Globus, ausgewählte Datenebenen und grundlegende Details.
- Plus: erweiterte Wetter-/Satellitenebenen, Historie, Favoriten, Filter und Benachrichtigungen.
- Pro: spätere Analyse-, Dashboard- und Exportfunktionen.

Erste Preis-Hypothesen, noch nicht validiert:
- Plus: 4,99 EUR/Monat oder 39,99 EUR/Jahr.
- Pro: 9,99 EUR/Monat.

Preise erst nach Nutzertests und Kosten-/Lizenzprüfung verbindlich festlegen.

## 10. Prüffragen vor jeder neuen Funktion

1. Welches konkrete Nutzerproblem löst die Funktion?
2. Verbessert sie Produktnutzen, Wiederkehrrate oder Zahlungsbereitschaft?
3. Welche Datenquelle wird benötigt?
4. Ist die Quelle kommerziell nutzbar?
5. Welche laufenden Kosten und Limits entstehen?
6. Welche bestehenden Funktionen könnten betroffen sein?
7. Wie wird die Funktion getestet?
8. Was ist das klare Abnahmekriterium?

Wenn eine Funktion keinen messbaren Nutzen für Nutzer oder Produktqualität bringt, wird sie zurückgestellt.

## 11. Definition of Done

Eine Änderung ist erst abgeschlossen, wenn:
- die Funktion im aktuellen Code umgesetzt ist,
- der Produktions-Build erfolgreich ist,
- betroffene Funktionen und Regressionen geprüft sind,
- Datenquelle, Lizenz und Attribution geklärt sind,
- keine Secrets im Frontend/Repository liegen,
- die Veröffentlichung erfolgreich und live geprüft ist,
- der Nutzer den aktuellen App-Link und eine klare Ergebnisübersicht erhält.

**Grundsatz:** God's Eye wird nicht durch möglichst viele Datenebenen erfolgreich, sondern durch zuverlässige Daten, verständliche Darstellung, wiederkehrenden Nutzwert und ein tragfähiges Kosten-/Lizenzmodell.
