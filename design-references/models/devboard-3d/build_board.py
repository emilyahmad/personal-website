#!/usr/bin/env python3
"""Rebuild devboard.kicad_pcb from the PRODUCTION outputs.

Sources:
  devboard.rpt  - footprint report: library footprint, position, rotation per part
  devboard.xml  - IPC-2581: tracks, vias, copper pours, silkscreen, nets
  Edge_Cuts     - board outline (21 x 51 mm, also in the IPC-2581 file)

Footprints (and their 3D models) come from the KiCad standard library.
Silkscreen is taken from the production data, so the footprints' own silk is
removed to avoid duplicates.

Run with KiCad's bundled Python:
  /Applications/KiCad/KiCad.app/Contents/Frameworks/Python.framework/Versions/Current/bin/python3 \
      build_board.py ../PRODUCTION devboard.kicad_pcb
"""
import os
import re
import sys
import xml.etree.ElementTree as ET

import pcbnew

FP_LIB_ROOT = "/Applications/KiCad/KiCad.app/Contents/SharedSupport/footprints"
NS = "{http://webstds.ipc.org/2581}"
MM = pcbnew.FromMM

# 3D model fixes: (footprint-name match, ref regex) -> (new model, offset, rotation)
MODEL_OVERRIDES = [
    # KiCad 10 doesn't ship the HRO model; the GCT USB4105 is pin-compatible.
    (lambda ref, fp: fp == "USB_C_Receptacle_HRO_TYPE-C-31-M-12",
     "${KICAD10_3DMODEL_DIR}/Connector_USB.3dshapes/"
     "USB_C_Receptacle_GCT_USB4105-xx-A_16P_TopMnt_Horizontal.step"),
    # Resistors were placed with the 0402 capacitor footprint; show resistor bodies.
    (lambda ref, fp: re.fullmatch(r"R\d+", ref) and fp == "C_0402_1005Metric",
     "${KICAD10_3DMODEL_DIR}/Resistor_SMD.3dshapes/R_0402_1005Metric.step"),
]


def pt(x, y):
    """IPC-2581 coords (y up) -> KiCad VECTOR2I (y down)."""
    return pcbnew.VECTOR2I(MM(float(x)), MM(-float(y)))


def parse_rpt(path):
    parts, cur = [], None
    for line in open(path):
        line = line.strip()
        if line.startswith("$MODULE"):
            cur = {}
        elif cur is None:
            continue
        elif line.startswith("reference "):
            cur["ref"] = line.split(None, 1)[1]
        elif line.startswith("value "):
            cur["value"] = line.split(None, 1)[1]
        elif line.startswith("footprint "):
            cur["fpid"] = line.split(None, 1)[1]
        elif line.startswith("position ") and "x" not in cur:
            nums = re.findall(r"-?\d+\.\d+", line)
            cur["x"], cur["y"], cur["rot"] = map(float, nums[:3])
        elif line.startswith("layer ") and "layer" not in cur:
            cur["layer"] = line.split()[1]
        elif line.startswith("$EndMODULE"):
            parts.append(cur)
            cur = None
    return parts


def poly_points(polygon):
    pts = []
    for e in polygon:
        tag = e.tag.replace(NS, "")
        if tag in ("PolyBegin", "PolyStepSegment"):
            pts.append((e.get("x"), e.get("y")))
        elif tag == "PolyStepCurve":
            raise NotImplementedError("arc segments not supported")
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts.pop()
    return pts


def main(prod_dir, out_path):
    rpt = os.path.join(prod_dir, "devboard.rpt")
    root = ET.parse(os.path.join(prod_dir, "devboard.xml")).getroot()

    board = pcbnew.NewBoard(out_path)
    board.SetCopperLayerCount(2)

    # ---- nets -------------------------------------------------------------
    nets = {}

    def net(name):
        if not name or name == "No Net":
            return None
        if name not in nets:
            n = pcbnew.NETINFO_ITEM(board, name)
            board.Add(n)
            nets[name] = n
        return nets[name]

    pin_net = {}  # (ref, pin) -> net name
    layers = {lf.get("layerRef"): lf for lf in root.iter(NS + "LayerFeature")}
    for lname in ("F.Cu", "B.Cu"):
        for st in layers[lname].iter(NS + "Set"):
            for pad in st.findall(NS + "Pad"):
                pr = pad.find(NS + "PinRef")
                if pr is not None and st.get("net"):
                    pin_net[(pr.get("componentRef"), pr.get("pin"))] = st.get("net")

    # ---- outline ----------------------------------------------------------
    edge_set = layers["Edge.Cuts"].find(NS + "Set/" + NS + "Features")
    loc = edge_set.find(NS + "Location")
    prim_id = edge_set.find(NS + "UserPrimitiveRef").get("id")
    rect = next(e for e in root.iter(NS + "EntryUser") if e.get("id") == prim_id).find(
        f"{NS}UserSpecial/{NS}RectRound")
    cx, cy = float(loc.get("x")), float(loc.get("y"))
    w, h = float(rect.get("width")), float(rect.get("height"))
    outline = pcbnew.PCB_SHAPE(board, pcbnew.SHAPE_T_RECTANGLE)
    outline.SetLayer(pcbnew.Edge_Cuts)
    outline.SetStart(pt(cx - w / 2, cy + h / 2))
    outline.SetEnd(pt(cx + w / 2, cy - h / 2))
    outline.SetWidth(MM(0.05))
    board.Add(outline)

    # ---- footprints -------------------------------------------------------
    missing, skipped = [], []
    for p in parse_rpt(rpt):
        if ":" not in p["fpid"]:
            # Board-local artwork (logos); drawn from the silkscreen data below.
            skipped.append(p["ref"])
            continue
        lib, name = p["fpid"].split(":", 1)
        lib_path = os.path.join(FP_LIB_ROOT, lib + ".pretty")
        fp = pcbnew.FootprintLoad(lib_path, name) if os.path.isdir(lib_path) else None
        if fp is None:
            missing.append(f'{p["ref"]} ({p["fpid"]})')
            continue
        fp.SetReference(p["ref"])
        fp.SetValue(p["value"])
        fp.SetFPID(pcbnew.LIB_ID(lib, name))
        if p.get("layer") == "back":
            fp.Flip(fp.GetPosition(), pcbnew.FLIP_DIRECTION_TOP_BOTTOM)
        fp.SetOrientationDegrees(p["rot"])
        fp.SetPosition(pcbnew.VECTOR2I(MM(p["x"]), MM(p["y"])))

        # Silkscreen comes from the production data instead.
        for field in fp.GetFields():
            if field.GetLayer() in (pcbnew.F_SilkS, pcbnew.B_SilkS):
                field.SetVisible(False)

        for pad in fp.Pads():
            n = net(pin_net.get((p["ref"], pad.GetNumber())))
            if n:
                pad.SetNet(n)

        for match, model in MODEL_OVERRIDES:
            if match(p["ref"], name):
                models = fp.Models()  # iterating yields copies; index to edit
                for i in range(len(models)):
                    models[i].m_Filename = model

        board.Add(fp)

        # Delete (not Remove): Remove corrupts the SWIG type registry.
        for item in list(fp.GraphicalItems()):
            if item.GetLayer() in (pcbnew.F_SilkS, pcbnew.B_SilkS):
                fp.Delete(item)

    # ---- tracks, vias, copper pours ----------------------------------------
    n_tracks = n_pours = n_vias = 0
    for lname, layer in (("F.Cu", pcbnew.F_Cu), ("B.Cu", pcbnew.B_Cu)):
        for st in layers[lname].iter(NS + "Set"):
            nt = net(st.get("net"))
            for line in st.iter(NS + "Line"):
                t = pcbnew.PCB_TRACK(board)
                t.SetStart(pt(line.get("startX"), line.get("startY")))
                t.SetEnd(pt(line.get("endX"), line.get("endY")))
                t.SetWidth(MM(float(line.find(NS + "LineDesc").get("lineWidth"))))
                t.SetLayer(layer)
                if nt:
                    t.SetNet(nt)
                board.Add(t)
                n_tracks += 1
            for contour in st.iter(NS + "Contour"):
                pts = poly_points(contour.find(NS + "Polygon"))
                s = pcbnew.PCB_SHAPE(board, pcbnew.SHAPE_T_POLY)
                s.SetLayer(layer)
                s.SetPolyPoints([pt(x, y) for x, y in pts])
                s.SetFilled(True)
                s.SetWidth(0)
                if nt:
                    s.SetNet(nt)
                board.Add(s)
                n_pours += 1

    for st in layers["F.Cu_B.Cu"].iter(NS + "Set"):
        hole = st.find(NS + "Hole")
        if hole is None or hole.get("platingStatus") != "VIA":
            continue
        v = pcbnew.PCB_VIA(board)
        v.SetPosition(pt(hole.get("x"), hole.get("y")))
        v.SetDrill(MM(float(hole.get("diameter"))))
        v.SetWidth(MM(0.6))
        v.SetLayerPair(pcbnew.F_Cu, pcbnew.B_Cu)
        nv = net(st.get("net"))
        if nv:
            v.SetNet(nv)
        board.Add(v)
        n_vias += 1

    # ---- silkscreen ---------------------------------------------------------
    line_widths = {
        e.get("id"): float(e.find(f"{NS}LineDesc").get("lineWidth"))
        for e in root.iter(NS + "EntryLineDesc")
    }
    user_prims = {e.get("id"): e for e in root.iter(NS + "EntryUser")}

    def width_of(el):
        ld = el.find(NS + "LineDesc")
        if ld is not None:
            return float(ld.get("lineWidth"))
        ref = el.find(NS + "LineDescRef")
        return line_widths.get(ref.get("id"), 0.12) if ref is not None else 0.12

    def seg(a, b, wmm, layer):
        s = pcbnew.PCB_SHAPE(board, pcbnew.SHAPE_T_SEGMENT)
        s.SetLayer(layer)
        s.SetStart(pt(*a))
        s.SetEnd(pt(*b))
        s.SetWidth(MM(wmm))
        board.Add(s)

    def filled_poly(pts, layer):
        s = pcbnew.PCB_SHAPE(board, pcbnew.SHAPE_T_POLY)
        s.SetLayer(layer)
        s.SetPolyPoints([pt(x, y) for x, y in pts])
        s.SetFilled(True)
        s.SetWidth(0)
        board.Add(s)

    n_silk = 0
    for lname, layer in (("F.Silkscreen", pcbnew.F_SilkS), ("B.Silkscreen", pcbnew.B_SilkS)):
        if lname not in layers:
            continue
        for feat in layers[lname].iter(NS + "Features"):
            for line in feat.iter(NS + "Line"):
                seg((line.get("startX"), line.get("startY")),
                    (line.get("endX"), line.get("endY")), width_of(line), layer)
                n_silk += 1
            for pl in feat.iter(NS + "Polyline"):
                pts = [(e.get("x"), e.get("y")) for e in pl
                       if e.tag in (NS + "PolyBegin", NS + "PolyStepSegment")]
                wmm = width_of(pl)
                for a, b in zip(pts, pts[1:]):
                    seg(a, b, wmm, layer)
                n_silk += 1
            for ref in feat.findall(NS + "UserPrimitiveRef"):
                prim = user_prims[ref.get("id")]
                seen = set()
                for contour in prim.iter(NS + "Contour"):
                    pts = poly_points(contour.find(NS + "Polygon"))
                    key = tuple(pts)
                    if key in seen:  # filled + outlined duplicates
                        continue
                    seen.add(key)
                    filled_poly(pts, layer)
                    n_silk += 1

    pcbnew.SaveBoard(out_path, board)
    print(f"footprints: {len(list(board.GetFootprints()))}, tracks: {n_tracks}, "
          f"pours: {n_pours}, vias: {n_vias}, silk items: {n_silk}, nets: {len(nets)}")
    if skipped:
        print("logo footprints drawn as silkscreen:", ", ".join(skipped))
    if missing:
        print("NOT FOUND in KiCad library:", ", ".join(missing))

    # ---- sanity check: library pads vs. production pad locations -----------
    prod_pads = {}
    for lname in ("F.Cu", "B.Cu"):
        for pad in layers[lname].iter(NS + "Pad"):
            pr = pad.find(NS + "PinRef")
            if pr is not None:
                l = pad.find(NS + "Location")
                prod_pads.setdefault((pr.get("componentRef"), pr.get("pin")), []).append(
                    (float(l.get("x")), -float(l.get("y"))))
    worst = {}
    for fp in board.GetFootprints():
        for pad in fp.Pads():
            key = (fp.GetReference(), pad.GetNumber())
            if key not in prod_pads:
                continue
            px, py = pcbnew.ToMM(pad.GetPosition().x), pcbnew.ToMM(pad.GetPosition().y)
            d = min(((px - x) ** 2 + (py - y) ** 2) ** 0.5 for x, y in prod_pads[key])
            worst[fp.GetReference()] = max(worst.get(fp.GetReference(), 0), d)
    bad = {k: round(v, 3) for k, v in worst.items() if v > 0.01}
    print("pad position check:", "all pads match production" if not bad else f"MISMATCH {bad}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
