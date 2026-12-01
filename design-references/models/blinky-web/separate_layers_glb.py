#!/usr/bin/env python3
"""Fix the "scratches" (z-fighting) on a KiCad-exported GLB.

KiCad stacks the board's surface layers only hundredths of a millimeter apart (e.g. the soldermask is
0.01 mm above the copper pads), too close for a browser's 3D renderer to tell which is in front, so they
flicker through each other in streaks. This moves the soldermask and silkscreen outward from the board
by a fraction of a millimeter, which is invisible at normal size but fixes the flicker.

Usage: python3 separate_layers_glb.py in.glb out.glb
Run it after recolor_glb.py. The site uses the result at public/models/toro-blinky.glb.
"""
import json, struct, sys

# How far to move each layer away from the board, in meters (the model's unit). 0.0002 = 0.2 mm.
MASK_OFFSET = 0.0002
SILK_OFFSET = 0.0004


def main(src, dst):
    data = open(src, "rb").read()
    magic, version, _ = struct.unpack("<4sII", data[:12])
    assert magic == b"glTF", "not a GLB file"
    json_len, json_type = struct.unpack("<I4s", data[12:20])
    assert json_type == b"JSON"
    gltf = json.loads(data[20:20 + json_len])
    rest = data[20 + json_len:]  # BIN chunk, untouched

    # The board's thickness runs along Y; its middle tells top-side layers from bottom-side ones.
    accessors = gltf["accessors"]

    def y_range(mesh):
        positions = [accessors[p["attributes"]["POSITION"]] for p in mesh["primitives"]]
        return min(a["min"][1] for a in positions), max(a["max"][1] for a in positions)

    board = next(m for m in gltf["meshes"] if m.get("name", "").endswith("_PCB"))
    board_mid = sum(y_range(board)) / 2

    moved = 0
    for node in gltf["nodes"]:
        if "mesh" not in node:
            continue
        mesh = gltf["meshes"][node["mesh"]]
        name = mesh.get("name") or ""
        offset = (MASK_OFFSET if name.endswith("_soldermask")
                  else SILK_OFFSET if name.endswith("_silkscreen") else None)
        if offset is None:
            continue
        assert "matrix" not in node, f"node for {name} uses a matrix; not handled"
        lo, hi = y_range(mesh)
        direction = 1 if (lo + hi) / 2 > board_mid else -1
        t = node.setdefault("translation", [0.0, 0.0, 0.0])
        t[1] += direction * offset
        moved += 1

    out = json.dumps(gltf, separators=(",", ":")).encode()
    out += b" " * (-len(out) % 4)  # JSON chunk must be 4-byte aligned
    total = 12 + 8 + len(out) + len(rest)
    with open(dst, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", version, total))
        f.write(struct.pack("<I4s", len(out), b"JSON"))
        f.write(out)
        f.write(rest)
    print(f"moved {moved} layers -> {dst}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
