"""Reuse the last Pages snapshot across builds. Never fetch from each client."""
import csv, gzip, io, json, os, time, urllib.request
from pathlib import Path

target = Path('public/orbits.json')
data = json.loads(target.read_text())
now = int(time.time())

def read(url):
    request = urllib.request.Request(url, headers={'Accept-Encoding':'gzip'})
    with urllib.request.urlopen(request, timeout=12) as res:
        body = res.read()
        return (gzip.decompress(body) if res.headers.get('Content-Encoding') == 'gzip' else body).decode('utf-8-sig')

if os.getenv('GITHUB_ACTIONS') == 'true':
    try:
        previous = json.loads(read('https://funkeadagency-droid.github.io/gods-eye-view-browser/orbits.json'))
        for group in data:
            if previous[group]['at'] > data[group]['at']:
                data[group] = previous[group]
    except Exception as error:
        print('Previous snapshot unavailable:', error)
        # Avoid repeatedly contacting the provider during a Pages outage.
        raise SystemExit(0)

    for group, snapshot in data.items():
        if now - snapshot['at'] < 21600:
            continue
        snapshot['at'] = now
        try:
            raw = read('https://celestrak.org/NORAD/elements/gp.php?GROUP='+group+'&FORMAT=csv')
            rows = list(csv.DictReader(io.StringIO(raw)))
            if not rows or not all(r.get('EPOCH') and r.get('NORAD_CAT_ID') and r.get('MEAN_MOTION') for r in rows):
                raise ValueError('Invalid GP response')
            snapshot['rows'] = rows
        except Exception as error:
            print(group, error)
    target.write_text(json.dumps(data,separators=(',',':')))
