# God's Eye – Datenanbieter und laufende Kosten

**Stand:** 21.12.2026  
**Zweck:** Kosten- und Lizenzgrundlage für das kommerzielle Startprodukt und das langfristige Zielprodukt. Preise in Originalwährung, grundsätzlich zzgl. Steuern, sofern nicht anders angegeben.

> Planungsgrundlage, keine Rechtsberatung und keine verbindliche Anbieterzusage. Vor Produktivbetrieb sind die dann gültigen Verträge, Preise und Nutzungsbedingungen erneut zu prüfen.

## 1. Kurzentscheidung

Empfohlener kommerzieller Start-Stack:
- Wetter am Kartenpunkt: Open-Meteo Commercial API.
- Wolken und Satellitenvisualisierungen: SSEC RealEarth und NASA GIBS, unter Beachtung der jeweiligen Bedingungen und Attribution.
- Deutsches Regenradar und amtliche Warnungen: DWD Open Data/Geodienste. Keine globale Radarabdeckung versprechen.
- Globaler Niederschlag: satellitengestützte Schätzprodukte klar von echtem Radar unterscheiden.
- Flugverkehr: FlyItalyADSB; für globale Abdeckung Pro.
- Schiffsverkehr: Open Waters AIS; für weltweite Abdeckung World.
- Naturereignisse: USGS, NASA EONET und NASA FIRMS.
- Basiskarte: MapLibre + OpenFreeMap.
- Geocoding: Nominatim nur innerhalb seiner strengen Nutzungsregeln; vor Wachstum ersetzen oder selbst betreiben.
- Backend/Proxy/Cache: Cloudflare Workers, damit API-Schlüssel nicht im Browser liegen und Datenabrufe gebündelt werden.

**Wichtige Hosting-Konsequenz:** GitHub Pages bleibt für Prototyp und Entwicklung geeignet, ist laut GitHub-Bedingungen aber nicht als kostenloses Hosting eines kommerziellen SaaS-Produkts vorgesehen. Vor einem kostenpflichtigen Launch muss das Hosting umziehen.

## 2. Anbieter- und Kostenübersicht

| Datenbereich | Anbieter / Schnittstelle | Öffentlicher Preis / Plan | Empfehlung |
|---|---|---|---|
| Wettervorhersage am Kartenpunkt | Open-Meteo Commercial API | Standard: 1 Mio. API-Aufrufe/Monat; Professional: 5 Mio.; Enterprise: 50 Mio.+. Die aktuelle Preisseite veröffentlicht in der Tarifübersicht keinen konkreten Betrag. Historisch veröffentlichte Preise von 29 USD (Standard) und 99 USD (Professional) sind kein bestätigter aktueller Tarif. | Standard budgetieren: **30–50 USD/Monat als vorläufige Rückstellung**. Vor Bestellung verbindliches Angebot prüfen. |
| Wolken, Wasserdampf, globale Satellitenvisualisierungen | SSEC RealEarth (UW–Madison) | Öffentliche Nutzung der Visualisierungen/API laut Nutzungsbedingungen kostenlos; keine Verfügbarkeitsgarantie. Global Infrared (`globalir`) und Global Visible (transparent Night, `globalvis-tsp`) bilden ein globales Tag-/Nacht-Komposit aus mehreren Satelliten; Aktualisierung stündlich. | **0 USD**; Attribution „Source: SSEC RealEarth, UW-Madison“. |
| Regionale Satellitenbilder | EUMETSAT EUMETView · MTG True Colour RGB | Öffentlicher WMS-Layer; Produktdaten CC BY 4.0 laut EUMETSAT-Katalog. Reprojektion durch den WMS in EPSG:3857; Tageslichtprodukt mit regionaler Abdeckung, transparent über dem globalen RealEarth-Bild. | **0 USD** als Planungswert; Attribution EUMETSAT; keine SLA-Zusage. |
| Satellitenbilder / globale Erdbeobachtung | NASA GIBS | Öffentliche Visualisierungsdienste; kein API-Preis ausgewiesen. | **0 USD**; NASA-Acknowledgement und produktspezifische Hinweise beachten. Kein Ersatz für hochauflösende kommerzielle Tasking-Bilder. |
| Deutsches Regenradar | DWD Open Data / Geodienste | Viele Open-Data-Leistungen entgeltfrei; Lizenz/Datensatzbedingungen beachten. | **0 EUR** für geeignete offene Datensätze. Abdeckung primär Deutschland. |
| Globales Regenradar | RainViewer API | Kostenlos nur für private, Bildungs- und kleine Community-Nutzung. Kommerzielle Integration nur nach individueller Vereinbarung; Preis nicht öffentlich. | **Nicht als kommerziell freigegeben einplanen.** Angebot einholen oder lizenzierte Alternative verwenden. |
| Amtliche Wetterwarnungen | DWD Geodienste / WarnWetter-Daten | Geeignete Open-Data-Dienste entgeltfrei; Nutzungs- und Quellenhinweise beachten. | **0 EUR** für geeignete offene Datensätze. DWD-Quelle und räumliche Abdeckung anzeigen. |
| Flugverkehr | FlyItalyADSB | Free: 0 EUR, 30 Requests/Minute, 300.000/Monat, Radius bis 500 km. Starter: 9 EUR/Monat, Radius bis 1.000 km. Pro: 49 EUR/Monat, globale Abfrage. Production: 149 EUR/Monat. Preise zzgl. Steuer. | Free nur für Test/regionale Nutzung; **Pro mit 49 EUR/Monat** für globales Startprodukt. Eine API-Key pro Produkt, serverseitig verwenden. |
| Flugverkehr – bestehende Quelle | ADSB.lol | Keine belastbare kommerzielle Preis-/Lizenzzusage in dieser Recherche bestätigt. | Nicht als alleinige kommerzielle Grundlage voraussetzen. Schriftliche Freigabe/Terms prüfen oder zu FlyItalyADSB migrieren. |
| Flugverkehr – Alternative | OpenSky Network | Kommerzielle Nutzung und produktiver REST-API-Betrieb benötigen vorherige schriftliche Lizenzvereinbarung. Preis nicht öffentlich. | Für Start nicht einplanen, solange keine schriftliche Lizenz- und Preiszusage vorliegt. |
| Schiffsverkehr | Open Waters AIS | Personal: kostenlos, nicht kommerziell. Fleet: 14 USD/Monat. Region: 24 USD/Monat. World: 49 USD/Monat. Custom mit SLA ab 499 USD/Monat. Bezahlte Tarife erlauben kommerzielle Nutzung. | **World mit 49 USD/Monat** für weltweite Schiffsansicht. Region für eingeschränkten Markttest. Token serverseitig halten. |
| Schiffsverkehr – Alternative | AISHub | API-Zugang für qualifizierte Stationsteilnehmer kostenlos; eigener AIS-Empfänger und definierte Qualitätswerte erforderlich. Ein Abruf pro Minute. Kommerzielle Produktdarstellung erlaubt; Rohdaten dürfen nicht weitergegeben werden. | Langfristig als Ergänzung interessant, nicht als sofortige globale Ersatzquelle ohne eigene Empfangsstation. |
| Erdbeben | USGS Earthquake Hazards Program GeoJSON Feed | Öffentlicher Feed ohne ausgewiesene API-Gebühr. | **0 USD**; Quelle und Zeitstempel anzeigen. |
| Naturereignisse | NASA EONET API v3 | Öffentliche API, kein Preis ausgewiesen; Ereignismetadaten. | **0 USD**; Ereignisse sind kuratiert und nicht als vollständige Echtzeit-Wahrheit darstellen. |
| Waldbrand-Hotspots | NASA FIRMS | Kostenloser MAP_KEY; Nutzungskontingent und 10-Minuten-Transaktionsfenster. | **0 USD**; MAP_KEY beantragen und Kontingent überwachen. |
| ISS-Position | Where the ISS at? API | Keine Authentifizierung; ungefähr 1 Anfrage/Sekunde. Kein Preis ausgewiesen. | **0 USD** als Planungswert für geringe Abfragefrequenz. Nutzungsbedingungen und Stabilität vor kommerziellem Launch gesondert prüfen. |
| Basiskarte / Vektorkacheln | MapLibre + OpenFreeMap | MapLibre Open Source; OpenFreeMap öffentliche Instanz kostenlos, kommerzielle Nutzung ausdrücklich erlaubt. Aktuell kein SLA. | **0 USD** zum Start. Attribution sichtbar halten. Bei kritischer Verfügbarkeit später selbst hosten oder Vertrag prüfen. |
| Geocoding / Ortssuche | OpenStreetMap Nominatim Public API | Kostenlos, aber maximal 1 Anfrage/Sekunde für die gesamte Anwendung; keine Client-Autovervollständigung; Caching, Identifikation und Attribution erforderlich. | **0 EUR** nur für moderaten, nutzerinitiierten Suchverkehr. Für Wachstum eigene Instanz oder kommerziellen Anbieter einplanen. |
| Backend / API-Proxy / Cache | Cloudflare Workers | Free: 100.000 Requests/Tag. Paid: ab 5 USD/Monat, 10 Mio. Requests/Monat enthalten; Mehrverbrauch laut Tarif. | **5 USD/Monat** als Grundbudget. API-Schlüssel ausschließlich serverseitig speichern. |
| Karten-Upgrade (optional) | MapTiler Cloud Flex | 30 USD/Monat plus ggf. nutzungsabhängige Mehrkosten. Reselling laut Preisseite nur im Custom-Tarif. | Nicht in den Start-Stack aufnehmen. Vor Nutzung in einem Endkundenprodukt schriftliche Lizenzklärung. |
| 3D-Globus-Alternative (optional) | Cesium ion | Commercial Individual 149 USD/Monat; Team 524 USD/Monat. Integration in extern angebotene Lösungen benötigt zusätzliche Integrationslizenz/Preisangebot. | **Nicht einplanen.** Das aktuelle Projekt nutzt MapLibre; ein Wechsel wäre nicht nötig. |

## 2.1 Globales farbiges Satellitenkomposit – Anbieterprüfung (21.12.2026)

Ziel: Ein möglichst zusammenhängendes, farbiges und regelmäßig aktualisiertes Satellitenbild der Erde als Kartenlayer. Nicht mit einem cloudfreien, aber nur jährlich aktualisierten Satelliten-Basiskartenmosaik verwechseln.

| Anbieter / Produkt | Tatsächliche Darstellung | Abdeckung / Aktualisierung | Kosten / Lizenzstatus | Einschätzung |
|---|---|---|---|---|
| **Meteomatics – `sat_rgb:idx`** | Globales satellitenübergreifendes **Falschfarben-RGB** aus sichtbaren und nahinfraroten Kanälen; kein True Colour. | GOES, Meteosat und Himawari; ca. 1–3 km am Subsatellitenpunkt; je nach Quelle alle 10–15 Minuten. Zusätzlich `sat_rgb_hd:idx` mit höherer Europa-Detailtreue. | API-Preis nutzungsabhängig und nur auf Anfrage; keine belastbare öffentliche Satelliten-Lizenz-/Preisangabe gefunden. | **Technisch bester Kandidat für einen Live-Farbkomposit-Test.** Vorher Bildprobe, API-Kontingent, kommerzielle Einbettung, Tile-/Caching-Rechte und Angebot schriftlich klären. |
| **NOAA CoastWatch – VIIRS True Color** | Echtes RGB aus roten, grünen und blauen Spektralbändern. | Global, ca. 2,3 km; tägliche Komposite, near-real-time mit bis zu mehreren Tagen Verzögerung. Polarumlaufende Satelliten, daher kein kontinuierlicher geostationärer Live-Stream. | Öffentliche Daten; NOAA CoastWatch-Acknowledgement erforderlich. Produkt-/Weiterverwendungsbedingungen vor kommerzieller Einbettung prüfen. | **Gute natürliche Farb-Referenz**, aber nicht als aktueller, lückenloser Live-Wetterlayer geeignet. |
| **The Weather Company – Visible Spectrum Global Satellite** | Sichtbarer Einzelkanal bei 0,65 µm, kein RGB-Farbkomposit. | Global etwa 66° S bis 66° N; 4 km; ca. 30 Minuten. Kachel-API. | Öffentlicher API-Tarif: Standard 500 USD/Monat bei Jahresvertrag; Satelliten-Add-on und genaue Produktfreigabe gesondert klären. | Kein Ersatz für gewünschte natürliche Farbe; technisch interessant für globale sichtbare Wolkenbilder. |
| **AccuWeather – Global Satellite API** | Globale Satelliten-Overlay-Kacheln und statische Bilder; öffentlich zugängliche Doku beschreibt u. a. Global IR, bestätigt aber kein globales True-Colour-RGB-Komposit. | Regional unterschiedliche Satelliten und Intervalle; Produkte werden zeitlich synchronisiert. | Satellite-Zugang nur im Enterprise-Tarif ausgewiesen; Preis auf Anfrage. | Erst nach schriftlicher Bestätigung eines konkreten Farbprodukts weiterverfolgen. |
| **EUMETSAT MTG GeoColour / True Colour** | Echtes Tageslicht-RGB; nachts IR-Wolken über statischem Black-Marble-Hintergrund. | MTG-Sichtfeld bei 0°: ungefähr 79° W–79° E und 77° S–77° N; kein globaler Vollerd-Layer. | Datenprodukt CC BY 4.0; EUMETSAT und NASA nennen, wenn GeoColour außerhalb EUMETView genutzt wird. | Als regionaler Layer gut; als globale Lösung ungeeignet. Das vorhandene MTG-True-Colour-Tagesprodukt ohne statischen Nachthintergrund bleibt die bessere Ergänzung. |
| **Mapbox Satellite** | Farbkorrekturtes, visuell hochwertiges Satelliten-/Luftbildmosaik, keine Live-Wetter-Satellitenaufnahme. | Globales Basismosaik; Quellen und Aktualisierungszeitpunkte variieren je Zoomstufe, Updates ohne festen Zeitplan. | Kommerzielle Mapbox-Lizenz und nutzungsabhängige Kosten; öffentliche Nutzung erfordert Attribution. | Für eine spätere statische Erdoberflächen-/Basiskartenansicht interessant, nicht für Wolken und aktuelle Wetterlage. |
| **EOxCloudless** | Natürliches, cloudfreies RGB-Mosaik aus Copernicus Sentinel-2. | Global über Land; jährliche Aktualisierung. | Kommerzielle Lizenz verfügbar, Preis/Umfang auf Anfrage. | Sehr gute statische Erdoberfläche, aber keine aktuelle Satellitenwetteransicht und keine vollständige Meeresabdeckung. |

### Ergebnis und Beschaffungsentscheidung

1. **Meteomatics zuerst testen:** Es ist der einzige in dieser Prüfung gefundene Anbieter, der ausdrücklich ein globales, konsistentes, satellitenübergreifendes Farbkomposit als API-Parameter anbietet. Die Farben sind Falschfarben; deshalb muss die tatsächliche Bildwirkung vor jeder Integration visuell geprüft werden.
2. **NOAA VIIRS als True-Colour-Vergleich:** Eignet sich zur Beurteilung, wie eine echte natürliche RGB-Darstellung aussieht, ist wegen Tageskomposit und Verzögerung aber kein Ersatz für das Live-Layer.
3. **Kein kostenpflichtiger Anbieter wird ohne Zustimmung aktiviert.** Vor einer Entscheidung sind Demo/Bildprobe und schriftliches Angebot einschließlich kommerzieller Einbettungs- und Tile-Rechte einzuholen.
4. SatWeave bleibt vorerst in neutralen Graustufen. RealEarth bleibt unverändert aktiv und unabhängig schaltbar.

## 3. Monatliche Budgetmodelle

### A. Technischer Prototyp / nicht-kommerzieller Test

| Position | Planwert |
|---|---:|
| OpenFreeMap, MapLibre, SSEC, NASA, USGS, EONET, DWD Open Data | 0 EUR / USD |
| Open-Meteo Free API | 0 EUR / USD, ausschließlich nicht-kommerziell |
| RainViewer Free | 0 EUR / USD, nur gemäß privaten/Bildungs-/Community-Bedingungen |
| FlyItalyADSB Free | 0 EUR |
| Open Waters Personal | 0 USD, ausschließlich privat/nicht-kommerziell |
| Cloudflare Workers Free | 0 USD |
| **Summe** | **0 EUR / USD API-Grundkosten** |

Dieser Modus ist kein zulässiges Setup für ein kostenpflichtiges oder werbefinanziertes Produkt.

### B. Kommerzieller Start mit globalem Anspruch

| Position | Planwert pro Monat |
|---|---:|
| Open-Meteo Standard – Budgetrückstellung, Preis noch bestätigen | 30–50 USD |
| FlyItalyADSB Pro – globale Flugabdeckung | 49 EUR |
| Open Waters AIS World – weltweite Schiffe | 49 USD |
| Cloudflare Workers Paid – Backend/Proxy/Cache | 5 USD |
| OpenFreeMap / MapLibre | 0 USD |
| SSEC RealEarth / NASA GIBS | 0 USD, vorbehaltlich Bedingungen |
| USGS / NASA EONET / NASA FIRMS | 0 USD, vorbehaltlich Bedingungen |
| DWD Open Data | 0 EUR, geeignete Datensätze |
| RainViewer | Nicht enthalten; kommerzielles Angebot erforderlich |
| **Planbare Zwischensumme** | **84–104 USD + 49 EUR / Monat** |
| **Zusätzlich** | RainViewer- oder Radar-Ersatzangebot, Steuern, ggf. weitere Nutzungskosten |

Das ist der sinnvollste Start-Budgetrahmen, wenn globale Flug- und Schiffsansichten tatsächlich zum Produktversprechen gehören. Die Open-Meteo-Rückstellung ist ausdrücklich kein bestätigter aktueller Anbieterpreis.

### C. Zielprodukt / erhöhte Nutzung

| Position | Zielprodukt-Budget |
|---|---:|
| Open-Meteo Professional | Vorläufig 99–150 USD/Monat reservieren; aktuellen Preis bestätigen |
| FlyItalyADSB Production | 149 EUR/Monat; Pro kann bei ausreichendem Volumen zunächst genügen |
| Open Waters World | 49 USD/Monat; bei SLA/Custom ab 499 USD/Monat |
| Cloudflare Workers | Ab 5 USD/Monat; Mehrverbrauch nach Requests/CPU |
| MapTiler / kommerzielle Karteninfrastruktur | Nur bei Bedarf; Flex ab 30 USD/Monat, Reselling-Rechte gesondert klären |
| Globales kommerzielles Regenradar | Individuelles Angebot erforderlich |
| Kommerzielle hochauflösende Satellitenbilder (z. B. Planet, Airbus, BlackSky) | Individuelles Angebot/Lizenz erforderlich; nicht im Basisbudget enthalten |
| Eigene Geocoding-/Dateninfrastruktur | Nach Nutzerzahl, Speicher und Betriebsmodell kalkulieren |

Das Zielprodukt hat bewusst keinen festen Gesamtbetrag: Radar-, Satelliten- und SLA-Verträge variieren je nach Abdeckung, Auflösung, Abrufvolumen und Weitergaberechten.

## 4. Wesentliche Lizenz- und Betriebsrisiken

1. **Open-Meteo:** Die kostenlose API ist laut Anbieterbedingungen nicht für kommerzielle Apps, Abonnements oder Werbung zugelassen. Vor Monetarisierung auf den kommerziellen Endpunkt und passenden Tarif wechseln.
2. **RainViewer:** Die öffentliche kostenlose API ist nicht für ein kommerzielles Produkt freigegeben. Bis zur schriftlichen Vereinbarung nicht als gesicherte Produktionsquelle verwenden.
3. **Open Waters AIS:** Personal-Tarif ist nicht kommerziell. Für das kommerzielle Produkt mindestens den passenden bezahlten Tarif wählen.
4. **FlyItalyADSB:** Kommerzielle Nutzung ist innerhalb der Tarifgrenzen erlaubt. CC BY-SA 4.0 Attribution und Share-Alike-Regeln für abgeleitete Datensätze beachten. Echtzeit-Weiterverkauf als Feed/API ist ohne schriftliche Vereinbarung untersagt.
5. **GitHub Pages:** GitHub untersagt die Nutzung als kostenloses Hosting für kommerzielle Websites, E-Commerce oder kommerzielle SaaS-Angebote. Vor kostenpflichtigem Launch auf geeignetes Hosting wechseln.
6. **Nominatim:** Maximal 1 Anfrage/Sekunde pro gesamter Anwendung; keine Autovervollständigung. Für größere Nutzerzahlen nicht als unbeschränkt skalierbare Geocoding-Lösung behandeln.
7. **EUMETSAT MTG True Colour:** Produktdaten im Katalog mit CC BY 4.0 ausgewiesen. Bei externer Darstellung EUMETSAT nennen. Das Tageslichtprodukt ist regional begrenzt (MTG über 0° Länge) und wird transparent über dem globalen RealEarth-Bild dargestellt. GeoColour wird bewusst nicht verwendet, weil dessen statischer NASA-Black-Marble-Nachthintergrund die globale Live-Ansicht verdeckt. Für die globale Tag-/Nachtansicht werden RealEarth `globalvis-tsp` (tagsüber) und `globalir` (nachts) kombiniert. Wikimedia-Schiffsfotos werden nur aus der direkten IMO-Kategorie bzw. mit strengem Namensabgleich übernommen; bei Unsicherheit wird kein Bild angezeigt.
8. **OpenSky:** Keine kommerzielle Nutzung ohne schriftliche Lizenz.
9. **AISstream:** Dienst endet am 31.12.2026; nicht neu integrieren und bestehende Abhängigkeiten entfernen, falls noch vorhanden.

## 5. Architekturregeln

- API-Schlüssel niemals in Frontend-Dateien oder öffentlichen GitHub-Commits speichern.
- Externe Anbieterzugriffe über Backend/Proxy führen, sofern Schlüssel, Quoten oder Caching dies erfordern.
- Datenabfragen zentral bündeln und cachen; nicht pro Browsernutzer identische Provider-Abfragen wiederholen.
- Für jede Datenebene Aktualisierungszeit, Quelle, Datenverzögerung und bekannte Abdeckung anzeigen.
- Bei Ausfall einer Quelle verständlichen Status zeigen; keine veralteten Daten als live ausgeben.
- Datenanbieter austauschbar halten; keine Anwendung fest an einen einzelnen Provider koppeln.
- Für jede Datenquelle Lizenz, Attribution, Cache-Regeln, Weitergaberechte, Limits, Prüfdatum und Kontakt dokumentieren.
- Daten nicht für Navigation, Flugsicherung, maritime Sicherheit oder andere sicherheitskritische Entscheidungen bewerben, sofern Anbieterbedingungen dies ausschließen.

## 6. Beschaffungsreihenfolge

1. Open-Meteo kommerziellen Tarif verbindlich prüfen.
2. FlyItalyADSB Free-Key für Integration sichern; vor globalem Produktbetrieb auf Pro wechseln.
3. Open Waters World für kommerzielle weltweite Schiffsansicht buchen; API- und Datenlizenz prüfen.
4. RainViewer nach schriftlichen kommerziellen Konditionen fragen. Wenn nicht wirtschaftlich: DWD für Deutschland und satellitengestützte globale Niederschlagsprodukte getrennt anbieten.
5. Cloudflare Worker als sicheren Provider-Proxy und Cache aufsetzen.
6. Vor öffentlichem Verkauf GitHub Pages durch kommerziell geeignetes Hosting ersetzen.
7. Erst bei nachgewiesenem Nutzerbedarf Angebote für globale Radar-, hochauflösende Satelliten- und SLA-Daten einholen.

## 7. Quellen und Anbieterlinks

- Open-Meteo Pricing: https://open-meteo.com/en/pricing
- Open-Meteo Terms: https://open-meteo.com/en/terms
- SSEC RealEarth Terms: https://www.ssec.wisc.edu/realearth/terms-of-use/
- SSEC RealEarth Global Composites (`globalvis-tsp`, `globalir`): https://realearth.ssec.wisc.edu/products/
- EUMETSAT MTG True Colour product: https://view.eumetsat.int/productviewer/productDetails/mtg_fd%3Argb_truecolour?v=default
- EUMETView WMS: https://view.eumetsat.int/geoserver/wms
- NASA GIBS API Docs: https://nasa-gibs.github.io/gibs-api-docs/
- DWD Open Data: https://opendata.dwd.de/
- DWD Geodienste: https://maps.dwd.de/
- RainViewer API Terms: https://www.rainviewer.com/api.html
- FlyItalyADSB Plans: https://flyitalyadsb.com/data/api/
- FlyItalyADSB Product Use: https://flyitalyadsb.com/data/products/
- FlyItalyADSB Terms: https://flyitalyadsb.com/terms/
- Open Waters AIS Pricing: https://openwaters.io/ais/pricing/
- Open Waters AIS Contributor Agreement: https://openwaters.io/ais/contributor-agreement/
- AISHub Contributor Access: https://www.aishub.net/join-us
- OpenSky Terms: https://opensky-network.org/about/terms-of-use
- USGS Earthquake Feeds: https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php
- NASA EONET API v3: https://eonet.gsfc.nasa.gov/docs/v3
- NASA FIRMS API: https://firms.modaps.eosdis.nasa.gov/api/
- Where the ISS at? API Docs: https://docs.wheretheiss.at/w/developer
- OpenFreeMap: https://openfreemap.org/
- OSM Nominatim Usage Policy: https://operations.osmfoundation.org/policies/nominatim/
- OSM Tile Usage Policy: https://operations.osmfoundation.org/policies/tiles/
- Cloudflare Workers Pricing: https://developers.cloudflare.com/workers/platform/pricing/
- GitHub Pages Terms: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features
- MapTiler Cloud Pricing: https://www.maptiler.com/cloud/pricing/
- Cesium ion Pricing: https://cesium.com/platform/cesium-ion/pricing/

## 8. Prüfstatus

Recherche- und Planungsbasis mit Stand 21.12.2026. Vor Vertragsabschluss Preise, Steuerbehandlung, Nutzungsrechte, Weitergabe, Caching, Attribution, SLA und Kündigungsfristen anhand der dann gültigen Anbieterunterlagen bestätigen. Insbesondere Open-Meteo, RainViewer, AIS und kommerzielle Radar-/Satellitenprodukte benötigen eine erneute Prüfung vor dem Launch.
