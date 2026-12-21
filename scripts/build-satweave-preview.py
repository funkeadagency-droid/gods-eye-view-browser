#!/usr/bin/env python3
"""Build a transparent global SatWeave visible-light preview for the God’s Eye prototype."""
from datetime import datetime, timezone, timedelta
from pathlib import Path
import numpy as np
from PIL import Image
import obstore
import xarray as xr
import zarr

OUT = Path("public/satellite/satweave-latest.png")
OUT.parent.mkdir(parents=True, exist_ok=True)
now = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
last_error = None
ds = None
used = None
for hours_back in range(0, 7):
    stamp = now - timedelta(hours=hours_back)
    prefix = f"zarr/2026_to_present/{stamp:%Y%m%dT%H0000}/mosaic.zarr"
    try:
        store = obstore.store.GCSStore(bucket="satweave_1", prefix=prefix, skip_signature=True)
        ds = xr.open_zarr(zarr.storage.ObjectStore(store), chunks=None)
        used = stamp
        break
    except Exception as exc:
        last_error = exc
if ds is None:
    raise RuntimeError(f"No accessible SatWeave hourly mosaic found in the last 7 hours: {last_error}")

# SatWeave's 640 nm red channel is available across all five satellite sectors.
# The 509 nm green channel is only available from Himawari and 470 nm blue from
# GOES-East/West + Himawari. Build a real three-channel RGB composite only where
# all three observations exist; elsewhere preserve the honest 640 nm grayscale
# image rather than inventing missing spectral information.
red = ds["mosaic_640_nm"].isel(time=0).values.astype("float32")
green = ds["mosaic_509_nm"].isel(time=0).values.astype("float32")
blue = ds["mosaic_470_nm"].isel(time=0).values.astype("float32")
valid = np.isfinite(red)
rgb_valid = valid & np.isfinite(green) & np.isfinite(blue)
if valid.mean() < 0.55:
    raise RuntimeError(f"Unexpectedly sparse SatWeave red-channel coverage: {valid.mean():.1%}")
# Fixed reflectance stretch and gamma keep appearance stable between hourly updates.
def stretch(channel):
    safe = np.nan_to_num(channel, nan=0.0, posinf=0.0, neginf=0.0)
    return np.clip(safe / 72.0, 0.0, 1.0) ** 0.78
r = stretch(red)
g = stretch(green)
b = stretch(blue)
gray = (r * 255).astype(np.uint8)
rgba = np.zeros((*red.shape, 4), dtype=np.uint8)
rgba[..., 0] = np.where(rgb_valid, (r * 255).astype(np.uint8), gray)
rgba[..., 1] = np.where(rgb_valid, (g * 255).astype(np.uint8), gray)
rgba[..., 2] = np.where(rgb_valid, (b * 255).astype(np.uint8), gray)
rgba[..., 3] = np.where(valid, 255, 0).astype(np.uint8)
# The source grid is north-to-south and longitude 0..360. Roll to -180..180.
rgba = np.roll(rgba, rgba.shape[1] // 2, axis=1)
Image.fromarray(rgba, mode="RGBA").save(OUT, optimize=True)
print(
    f"Created {OUT} from SatWeave {used.isoformat()} UTC; "
    f"visible coverage {valid.mean():.1%}; true-RGB coverage {rgb_valid.mean():.1%}; "
    f"size {OUT.stat().st_size:,} bytes"
)

# Build a Web-Mercator XYZ tile pyramid for reliable rendering on MapLibre's globe.
# SatWeave source is an equirectangular EPSG:4326 image; MapLibre raster tiles
# perform the geographic reprojection correctly, including the globe projection.
from math import atan, sinh, pi

source = np.asarray(Image.open(OUT).convert("RGBA"))
height, width = source.shape[:2]
tile_size = 256
TILE_ROOT = OUT.parent / "tiles"
if TILE_ROOT.exists():
    import shutil
    shutil.rmtree(TILE_ROOT)
for z in range(0, 5):
    n = 1 << z
    world = tile_size * n
    for tx in range(n):
        for ty in range(n):
            px = tx * tile_size + np.arange(tile_size, dtype=np.float64) + 0.5
            py = ty * tile_size + np.arange(tile_size, dtype=np.float64) + 0.5
            lon = px / world * 360.0 - 180.0
            merc_y = 1.0 - 2.0 * py / world
            lat = np.degrees(np.arctan(np.sinh(np.pi * merc_y)))
            sx = np.clip(np.rint((lon + 180.0) / 360.0 * (width - 1)).astype(np.int32), 0, width - 1)
            sy = np.clip(np.rint((90.0 - lat) / 180.0 * (height - 1)).astype(np.int32), 0, height - 1)
            tile = source[sy[:, None], sx[None, :]]
            if not np.any(tile[..., 3]):
                continue
            tile_path = TILE_ROOT / str(z) / str(tx) / f"{ty}.png"
            tile_path.parent.mkdir(parents=True, exist_ok=True)
            Image.fromarray(tile, mode="RGBA").save(tile_path, optimize=True)
print(f"Created XYZ raster tiles at {TILE_ROOT} (zoom 0–4)")
