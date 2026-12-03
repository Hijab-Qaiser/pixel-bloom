"""Turns the frames recorded by capture.ts into crisp, looping GIFs in docs/media/.

    python tools/readme/encode.py            # every recording in dist/readme-frames
    python tools/readme/encode.py welcome    # just one

Needs Pillow and NumPy (pip install pillow numpy). Frames are kept at their 2x capture size so
the GIFs stay sharp on high-density screens; one palette is shared by every
frame (no dithering), so pixel art keeps clean edges and colours never shimmer.
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
FRAMES = ROOT / "dist" / "readme-frames"
OUT = ROOT / "docs" / "media"

# Extra time on the last frame so each loop has a moment of rest.
END_HOLD_MS = 1200


def load(name: str) -> tuple[list[Image.Image], list[int]]:
    folder = FRAMES / name
    frames = json.loads((folder / "frames.json").read_text(encoding="utf-8"))
    images: list[Image.Image] = []
    durations: list[int] = []
    previous = b""
    for frame in frames:
        image = Image.open(folder / Path(frame["file"]).name).convert("RGB")
        data = image.tobytes()
        if data == previous and durations:
            durations[-1] += frame["ms"]
            continue
        images.append(image)
        durations.append(frame["ms"])
        previous = data
    durations[-1] += END_HOLD_MS
    return images, durations


EXACT_COLOURS = 160


def shared_palette(images: list[Image.Image]) -> Image.Image:
    """The most used colours are kept exactly (backgrounds, outlines, pixel art);
    median cut only fills the leftover slots with anti-aliased text shades."""
    step = max(1, len(images) // 16)
    sample = images[::step]
    width, height = sample[0].size
    montage = Image.new("RGB", (width, height * len(sample)))
    for index, image in enumerate(sample):
        montage.paste(image, (0, height * index))

    counts = montage.getcolors(maxcolors=width * height * len(sample)) or []
    counts.sort(reverse=True)
    exact = [colour for _, colour in counts[:EXACT_COLOURS]]
    colours = list(exact)
    if len(counts) > EXACT_COLOURS:
        rest = montage.quantize(colors=256 - EXACT_COLOURS, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        flat = (rest.getpalette() or [])[: (256 - EXACT_COLOURS) * 3]
        extra = [tuple(flat[i : i + 3]) for i in range(0, len(flat), 3)]
        colours += [colour for colour in extra if colour not in exact]

    palette = Image.new("P", (1, 1))
    flat_palette = [channel for colour in colours[:256] for channel in colour]
    palette.putpalette(flat_palette + [0] * (768 - len(flat_palette)))
    return palette


def to_indexed(image: Image.Image, palette: Image.Image, cache: dict[int, int]) -> Image.Image:
    """Maps every pixel to its palette entry: exact colours map exactly, the rest
    to the nearest entry. (Pillow's own lookup is reduced-precision, which turns
    pure white into a near-white.)"""
    colours = np.array((palette.getpalette() or [])[:768], dtype=np.int32).reshape(-1, 3)
    rgb = np.asarray(image, dtype=np.int32)
    keys = (rgb[..., 0] << 16) | (rgb[..., 1] << 8) | rgb[..., 2]
    unique, inverse = np.unique(keys, return_inverse=True)
    lookup = np.empty(len(unique), dtype=np.uint8)
    for i, key in enumerate(unique.tolist()):
        index = cache.get(key)
        if index is None:
            colour = np.array([(key >> 16) & 255, (key >> 8) & 255, key & 255])
            index = int(np.argmin(((colours - colour) ** 2).sum(axis=1)))
            cache[key] = index
        lookup[i] = index
    indexed = Image.fromarray(lookup[inverse].reshape(keys.shape), mode="P")
    indexed.putpalette(palette.getpalette() or [])
    return indexed


def encode(name: str) -> None:
    images, durations = load(name)
    palette = shared_palette(images)
    cache: dict[int, int] = {}
    frames = [to_indexed(image, palette, cache) for image in images]
    # GIF timing is in hundredths of a second.
    durations = [max(20, round(ms / 10) * 10) for ms in durations]
    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / f"{name}.gif"
    frames[0].save(
        target,
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=0,
        disposal=1,
    )
    size_kb = target.stat().st_size / 1024
    print(f"wrote docs/media/{name}.gif: {len(frames)} frames, {sum(durations) / 1000:.1f}s, {size_kb:.0f} KB")


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(p.name for p in FRAMES.iterdir() if (p / "frames.json").exists())
    for name in names:
        encode(name)
