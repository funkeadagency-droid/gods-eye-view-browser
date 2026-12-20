#!/usr/bin/env python3
"""Fetch a regional ADS-B snapshot for God's Eye View.
Source data: ADSB.lol, ODbL 1.0. Attribution is displayed in the app.
"""
import json
import os
import time
import urllib.request
from datetime import datetime, timezone

LAT, LON, RADIUS_NM = 51.2, 7.6, 250
URL = f"https://api.adsb.lol/v2/point/{LAT}/{LON}/{RADIUS_NM}"
os.makedirs("public", exist_ok=True)
now = time.time()
payload = {
    "source": "ADSB.lol",
    "license": "ODbL-1.0",
    "generatedAt": datetime.now(timezone.utc).isoformat(),
    "center": {"lat": LAT, "lon": LON},
    "radiusNm": RADIUS_NM,
    "aircraft": [],
}
try:
    request = urllib.request.Request(URL, headers={
        "User-Agent": "GodsEyeView/1.0 (public situational-awareness map)",
        "Accept": "application/json",
    })
    with urllib.request.urlopen(request, timeout=35) as response:
        if response.status != 200:
            raise RuntimeError(f"ADSB.lol HTTP {response.status}")
        raw = json.loads(response.read().decode("utf-8"))
    # Current /v2/point returns "ac"; accept "aircraft" for compatibility.
    aircraft_rows = raw.get("ac") or raw.get("aircraft") or []
    if not isinstance(aircraft_rows, list):
        raise RuntimeError("ADSB.lol returned an unexpected aircraft payload")
    if not aircraft_rows and raw.get("msg") not in (None, "", "No error"):
        raise RuntimeError(str(raw.get("msg")))
    for item in aircraft_rows:
        lat, lon = item.get("lat"), item.get("lon")
        if not isinstance(lat, (int, float)) or not isinstance(lon, (int, float)):
            continue
        seen = item.get("seen_pos", item.get("seen", 0))
        if isinstance(seen, (int, float)) and seen > 120:
            continue
        alt = item.get("alt_baro")
        on_ground = alt == "ground"
        altitude_m = round(float(alt) * 0.3048, 1) if isinstance(alt, (int, float)) else None
        gs, vr = item.get("gs"), item.get("baro_rate")
        payload["aircraft"].append({
            "hex": item.get("hex", ""),
            "flight": (item.get("flight") or "").strip(),
            "registration": item.get("r"),
            "aircraftType": item.get("t"),
            "military": bool(item.get("mil")),
            "emitterCategory": item.get("category"),
            "operator": item.get("ownOp"),
            "lat": lat, "lon": lon,
            "altitudeM": altitude_m,
            "onGround": on_ground,
            "velocityMs": round(float(gs) * 0.514444, 2) if isinstance(gs, (int, float)) else None,
            "track": item.get("track") if isinstance(item.get("track"), (int, float)) else 0,
            "verticalRate": round(float(vr) * 0.00508, 3) if isinstance(vr, (int, float)) else None,
            "lastContact": int(now - seen) if isinstance(seen, (int, float)) else int(now),
        })
    payload["count"] = len(payload["aircraft"])
    payload["providerTime"] = raw.get("now")
    payload["providerMessage"] = raw.get("msg")
    print(f"ADSB.lol snapshot: {payload['count']} aircraft")
except Exception as exc:
    payload["error"] = str(exc)
    payload["count"] = 0
    print(f"Aircraft snapshot unavailable: {exc}")
with open("public/aircraft.json", "w", encoding="utf-8") as handle:
    json.dump(payload, handle, separators=(",", ":"), ensure_ascii=False)
