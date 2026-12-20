#!/usr/bin/env python3
"""Build a merged aircraft snapshot from ADSB.lol.
Regional feed: aircraft around Luedenscheid. Global feed: all military-registered aircraft.
Source data is published by ADSB.lol under ODbL 1.0.
"""
import json
import os
import time
import urllib.request
from datetime import datetime, timezone

LAT, LON, RADIUS_NM = 51.2, 7.6, 250
BASE = "https://api.adsb.lol/v2"
HEADERS = {
    "User-Agent": "GodsEyeView/1.0 (public situational-awareness map)",
    "Accept": "application/json",
}
NOW = time.time()
os.makedirs("public", exist_ok=True)

def request_json(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=40) as response:
        if response.status != 200:
            raise RuntimeError(f"HTTP {response.status}")
        data = json.loads(response.read().decode("utf-8"))
    if not isinstance(data, dict):
        raise RuntimeError("Unexpected API response")
    if data.get("msg") not in (None, "", "No error"):
        raise RuntimeError(str(data.get("msg")))
    rows = data.get("ac") or data.get("aircraft") or []
    if not isinstance(rows, list):
        raise RuntimeError("Unexpected aircraft payload")
    return data, rows

def country_from_registration(reg):
    reg = (reg or "").upper()
    prefixes = [
        ("D-", "Germany"), ("G-", "United Kingdom"), ("F-", "France"),
        ("I-", "Italy"), ("EC-", "Spain"), ("OE-", "Austria"),
        ("HB-", "Switzerland"), ("PH-", "Netherlands"), ("SE-", "Sweden"),
        ("LN-", "Norway"), ("OH-", "Finland"), ("OY-", "Denmark"),
        ("C-", "Canada"), ("N", "United States"), ("VH-", "Australia"),
        ("JA", "Japan"), ("B-", "China"), ("HL", "South Korea"),
        ("TC-", "Türkiye"), ("9H-", "Malta"), ("EI-", "Ireland"),
        ("SP-", "Poland"), ("OK-", "Czechia"), ("RA-", "Russia"),
        ("4X-", "Israel"), ("A6-", "United Arab Emirates"), ("A7-", "Qatar"),
    ]
    for prefix, country in prefixes:
        if reg.startswith(prefix):
            return country
    return ""

def normalize(item, source):
    lat, lon = item.get("lat"), item.get("lon")
    if not isinstance(lat, (int, float)) or not isinstance(lon, (int, float)):
        return None
    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        return None
    seen_pos = item.get("seen_pos", item.get("seen", 0))
    if isinstance(seen_pos, (int, float)) and seen_pos > 120:
        return None
    alt = item.get("alt_baro")
    on_ground = alt == "ground"
    altitude_m = round(float(alt) * 0.3048, 1) if isinstance(alt, (int, float)) else None
    alt_geom = item.get("alt_geom")
    geom_alt_m = round(float(alt_geom) * 0.3048, 1) if isinstance(alt_geom, (int, float)) else None
    gs, vr = item.get("gs"), item.get("baro_rate")
    reg = item.get("r") or ""
    seen = item.get("seen", seen_pos if isinstance(seen_pos, (int, float)) else 0)
    return {
        "hex": str(item.get("hex") or "").lower(),
        "flight": (item.get("flight") or "").strip(),
        "registration": reg,
        "country": country_from_registration(reg),
        "aircraftType": item.get("t"),
        "military": bool(item.get("mil")) or source == "ADSB.lol /mil",
        "emitterCategory": item.get("category"),
        "operator": item.get("ownOp"),
        "lat": lat, "lon": lon,
        "altitudeM": altitude_m,
        "geometricAltitudeM": geom_alt_m,
        "onGround": on_ground,
        "velocityMs": round(float(gs) * 0.514444, 2) if isinstance(gs, (int, float)) else None,
        "track": item.get("track") if isinstance(item.get("track"), (int, float)) else None,
        "trueHeading": item.get("true_heading") if isinstance(item.get("true_heading"), (int, float)) else None,
        "magneticHeading": item.get("mag_heading") if isinstance(item.get("mag_heading"), (int, float)) else None,
        "trackRate": item.get("track_rate"),
        "roll": item.get("roll"),
        "verticalRate": round(float(vr) * 0.00508, 3) if isinstance(vr, (int, float)) else None,
        "geometricVerticalRate": item.get("geom_rate"),
        "squawk": item.get("squawk"),
        "emergency": item.get("emergency"),
        "navModes": item.get("nav_modes") or [],
        "navHeading": item.get("nav_heading"),
        "navAltitudeMcp": item.get("nav_altitude_mcp"),
        "navAltitudeFms": item.get("nav_altitude_fms"),
        "navQnh": item.get("nav_qnh"),
        "messages": item.get("messages"),
        "signalDbfs": item.get("rssi"),
        "signalType": item.get("type"),
        "direction": item.get("dir"),
        "distanceNm": item.get("dst"),
        "seenSeconds": seen if isinstance(seen, (int, float)) else None,
        "lastContact": int(NOW - seen) if isinstance(seen, (int, float)) else int(NOW),
        "source": source,
    }

payload = {
    "source": "ADSB.lol",
    "license": "ODbL-1.0",
    "generatedAt": datetime.now(timezone.utc).isoformat(),
    "center": {"lat": LAT, "lon": LON},
    "radiusNm": RADIUS_NM,
    "coverage": "Regional live aircraft around Luedenscheid plus global military aircraft feed",
    "aircraft": [],
    "sourceStats": {},
    "errors": [],
}
merged = {}
for name, url in [
    ("regional", f"{BASE}/point/{LAT}/{LON}/{RADIUS_NM}"),
    ("globalMilitary", f"{BASE}/mil"),
]:
    try:
        raw, rows = request_json(url)
        accepted = 0
        for item in rows:
            aircraft = normalize(item, "ADSB.lol /mil" if name == "globalMilitary" else "ADSB.lol /point")
            if not aircraft:
                continue
            key = aircraft["hex"] or f'{aircraft["lat"]:.5f},{aircraft["lon"]:.5f}'
            existing = merged.get(key)
            # Prefer the regional observation when both feeds contain the same aircraft.
            if existing is None or (name == "regional" and existing.get("source") != "ADSB.lol /point"):
                merged[key] = aircraft
            accepted += 1
        payload["sourceStats"][name] = {
            "received": len(rows),
            "accepted": accepted,
            "providerTime": raw.get("now"),
            "cachedTime": raw.get("ctime"),
        }
        print(f"{name}: {accepted}/{len(rows)} usable aircraft")
    except Exception as exc:
        payload["errors"].append(f"{name}: {exc}")
        print(f"{name} unavailable: {exc}")

payload["aircraft"] = list(merged.values())
payload["count"] = len(payload["aircraft"])
payload["militaryCount"] = sum(1 for a in payload["aircraft"] if a["military"])
payload["regionalCount"] = sum(1 for a in payload["aircraft"] if a["source"] == "ADSB.lol /point")
payload["globalMilitaryCount"] = sum(1 for a in payload["aircraft"] if a["source"] == "ADSB.lol /mil")
if not payload["aircraft"]:
    payload["error"] = "; ".join(payload["errors"]) or "No aircraft data returned"
print(f"Merged snapshot: {payload['count']} aircraft, {payload['militaryCount']} military")
with open("public/aircraft.json", "w", encoding="utf-8") as handle:
    json.dump(payload, handle, separators=(",", ":"), ensure_ascii=False)
