#!/usr/bin/env python3
"""Recolor a KiCad-exported GLB: white soldermask, black silkscreen.

Usage: python3 recolor_glb.py in.glb out.glb
"""
import json, struct, sys

# glTF baseColorFactor is linear RGB
MASK_COLOR = [1.0, 1.0, 1.0, 1.0]       # white
SILK_COLOR = [0.004, 0.004, 0.004, 1.0]  # black


def main(src, dst):
    data = open(src, "rb").read()
    magic, version, _ = struct.unpack("<4sII", data[:12])
    assert magic == b"glTF", "not a GLB file"
    json_len, json_type = struct.unpack("<I4s", data[12:20])
    assert json_type == b"JSON"
    gltf = json.loads(data[20:20 + json_len])
    rest = data[20 + json_len:]  # BIN chunk, untouched

    targets = {}
    for mesh in gltf["meshes"]:
        name = mesh.get("name") or ""
        color = (MASK_COLOR if name.endswith("_soldermask")
                 else SILK_COLOR if name.endswith("_silkscreen") else None)
        if color:
            for prim in mesh["primitives"]:
                if "material" in prim:
                    targets[prim["material"]] = color

    for idx, color in targets.items():
        pbr = gltf["materials"][idx].setdefault("pbrMetallicRoughness", {})
        pbr["baseColorFactor"] = color
        pbr["metallicFactor"] = 0.0
        pbr["roughnessFactor"] = 0.6

    out = json.dumps(gltf, separators=(",", ":")).encode()
    out += b" " * (-len(out) % 4)  # JSON chunk must be 4-byte aligned
    total = 12 + 8 + len(out) + len(rest)
    with open(dst, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", version, total))
        f.write(struct.pack("<I4s", len(out), b"JSON"))
        f.write(out)
        f.write(rest)
    print(f"recolored {len(targets)} materials -> {dst}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
