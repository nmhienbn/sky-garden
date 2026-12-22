#!/usr/bin/env python3
"""Deterministic, original procedural SVG art for future KVTM content.

Standard library only. No AI model, research image, external file, font, or
network resource is used. Each SVG is written with a JSON metadata sidecar;
existing output files are never overwritten.
"""

import argparse
import hashlib
import json
import math
import os
import re
import sys
from pathlib import Path
from xml.sax.saxutils import quoteattr

GENERATOR = "tools/generate_content_art.py"
VERSION = "1.0.0"
LICENSE = "Original KVTM remake procedural art; no external image input"
ID_PATTERN = re.compile(r"[a-z0-9_]+\Z")
COLOR_PATTERN = re.compile(r"#[0-9a-fA-F]{6}\Z")
PLANT_COLORS = ("#ec5f9d", "#4f9d4f", "#f6c453", "#3a2933")
POT_COLORS = ("#c9754b", "#8a4b3a", "#6a4234", "#3a2933")


class OutputError(Exception):
    """A safe, user-facing output error."""


def _identifier(value):
    if not ID_PATTERN.fullmatch(value):
        raise argparse.ArgumentTypeError("must match [a-z0-9_]+")
    return value


def _dimension(value):
    try:
        number = int(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("must be an integer from 128 to 512") from exc
    if not 128 <= number <= 512:
        raise argparse.ArgumentTypeError("must be from 128 to 512")
    return number


def _petals(value):
    try:
        number = int(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("must be an integer from 5 to 24") from exc
    if not 5 <= number <= 24:
        raise argparse.ArgumentTypeError("must be from 5 to 24")
    return number


def _color(value):
    if not COLOR_PATTERN.fullmatch(value):
        raise argparse.ArgumentTypeError("expected a #RRGGBB color")
    return value.lower()


def _output_dir(value):
    if not value:
        raise argparse.ArgumentTypeError("must not be empty")
    path = Path(value)
    if ".." in path.parts:
        raise argparse.ArgumentTypeError("must not contain '..' path traversal")
    return path


def _add_palette(parser, kind, defaults):
    primary, secondary, accent, outline = defaults
    if kind == "plant":
        names = (("--primary", "--petal-color"), ("--secondary", "--leaf-color"),
                 ("--accent", "--center-color"))
        roles = ("petal", "leaf/stem", "flower-center")
    else:
        names = (("--primary", "--body-color"), ("--secondary", "--rim-color"),
                 ("--accent", "--soil-color"))
        roles = ("body", "rim/detail", "soil")
    for option_names, role, default in zip(names, roles, (primary, secondary, accent)):
        parser.add_argument(*option_names, dest=option_names[0][2:], type=_color,
                            default=default, metavar="#RRGGBB",
                            help=f"{role} color")
    parser.add_argument("--outline", "--outline-color", dest="outline", type=_color,
                        default=outline, metavar="#RRGGBB", help="outline color")


def build_parser():
    parser = argparse.ArgumentParser(
        description="Generate original deterministic KVTM plant/pot SVG art and JSON metadata.",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
        allow_abbrev=False,
    )
    parser.add_argument("--version", action="version", version=f"%(prog)s {VERSION}")
    subparsers = parser.add_subparsers(dest="kind", required=True, metavar="{plant,pot}")
    for kind in ("plant", "pot"):
        defaults = PLANT_COLORS if kind == "plant" else POT_COLORS
        sub = subparsers.add_parser(
            kind,
            help=f"generate one {kind} SVG plus its .json sidecar",
            description=f"Generate one original cartoon {kind}; transparent background, no text.",
            formatter_class=argparse.ArgumentDefaultsHelpFormatter,
            allow_abbrev=False,
        )
        sub.add_argument("--out", required=True, type=_output_dir, metavar="DIR",
                         help="output directory (created if needed; '..' is rejected)")
        sub.add_argument("--id", required=True, type=_identifier, metavar="ID",
                         help="new file basename; letters a-z, digits, underscore only")
        sub.add_argument("--width", type=_dimension, default=256, metavar="PX",
                         help="SVG width, 128..512")
        sub.add_argument("--height", type=_dimension, default=256, metavar="PX",
                         help="SVG height, 128..512")
        _add_palette(sub, kind, defaults)
        if kind == "plant":
            sub.add_argument("--petals", type=_petals, default=12, metavar="N",
                             help="petal count, 5..24")
            sub.add_argument("--bloom", choices=("daisy", "round", "star"), default="daisy",
                             help="flower construction")
        else:
            sub.add_argument("--shape", choices=("round", "square", "bowl", "crescent"),
                             default="round", help="pot silhouette")
    return parser


def _number(value):
    value = round(float(value), 3)
    if abs(value) < 0.0005:
        value = 0.0
    return f"{value:.3f}".rstrip("0").rstrip(".")


def _attrs(attrs):
    return "".join(f" {name}={quoteattr(str(value))}" for name, value in attrs.items())


def _open(name, attrs=None):
    return f"<{name}{_attrs(attrs or {})}>"


def _close(name):
    return f"</{name}>"


def _empty(name, attrs=None):
    return f"<{name}{_attrs(attrs or {})}/>"


def _mix(first, second, amount):
    a = tuple(int(first[index:index + 2], 16) for index in (1, 3, 5))
    b = tuple(int(second[index:index + 2], 16) for index in (1, 3, 5))
    rgb = tuple(round(x + (y - x) * amount) for x, y in zip(a, b))
    return "#" + "".join(f"{channel:02x}" for channel in rgb)


def _gradient(gradient_id, first, middle, last, radial=False):
    kind = "radialGradient" if radial else "linearGradient"
    attrs = {"id": gradient_id}
    if not radial:
        attrs.update({"x1": "0%", "y1": "0%", "x2": "100%", "y2": "100%"})
    lines = [_open(kind, attrs)]
    for offset, color in (("0%", first), ("52%", middle), ("100%", last)):
        lines.append(_empty("stop", {"offset": offset, "stop-color": color}))
    lines.append(_close(kind))
    return lines


def _leaf_path(cx, y, side, length, height):
    return (
        f"M {_number(cx)} {_number(y)} "
        f"C {_number(cx + side * length * 0.22)} {_number(y - height * 0.68)} "
        f"{_number(cx + side * length * 0.80)} {_number(y - height * 0.62)} "
        f"{_number(cx + side * length)} {_number(y - height * 0.10)} "
        f"C {_number(cx + side * length * 0.84)} {_number(y + height * 0.43)} "
        f"{_number(cx + side * length * 0.28)} {_number(y + height * 0.42)} "
        f"{_number(cx)} {_number(y)} Z"
    )


def _leaf_vein(cx, y, side, length, height):
    return (
        f"M {_number(cx + side * length * 0.08)} {_number(y)} "
        f"Q {_number(cx + side * length * 0.52)} {_number(y - height * 0.18)} "
        f"{_number(cx + side * length * 0.88)} {_number(y - height * 0.10)}"
    )


def _plant_svg(width, height, petals, bloom, palette):
    primary = palette["primary"]
    secondary = palette["secondary"]
    accent = palette["accent"]
    outline = palette["outline"]
    cx = width / 2
    unit = min(width, height)
    root_y = height * 0.90
    flower_radius = unit * 0.22
    bloom_y = max(height * 0.23, flower_radius * 1.20)
    stem_top = bloom_y + flower_radius * 0.16
    stroke = max(1.4, unit * 0.009)
    leaf_light = _mix(secondary, "#ffffff", 0.34)
    leaf_dark = _mix(secondary, outline, 0.30)
    root_color = _mix(accent, outline, 0.36)

    lines = [
        _open("svg", {
            "xmlns": "http://www.w3.org/2000/svg", "width": str(width),
            "height": str(height), "viewBox": f"0 0 {width} {height}",
        }),
        _open("defs"),
    ]
    lines += _gradient("petalGradient", _mix(primary, "#ffffff", 0.42), primary,
                       _mix(primary, outline, 0.22))
    lines += _gradient("leafGradient", leaf_light, secondary, leaf_dark)
    lines += _gradient("centerGradient", _mix(accent, "#ffffff", 0.58),
                       accent, _mix(accent, outline, 0.25), radial=True)
    lines += [_close("defs")]

    lines.append(_empty("ellipse", {
        "cx": _number(cx), "cy": _number(min(height * 0.955, root_y + unit * 0.05)),
        "rx": _number(unit * 0.19), "ry": _number(unit * 0.035),
        "fill": outline, "opacity": "0.16",
    }))

    # Root system: the metadata anchor is the bottom-center root crown.
    root_paths = (
        f"M {_number(cx)} {_number(root_y - unit * 0.035)} "
        f"C {_number(cx - unit * 0.018)} {_number(root_y + unit * 0.005)} "
        f"{_number(cx + unit * 0.014)} {_number(root_y + unit * 0.030)} "
        f"{_number(cx)} {_number(root_y + unit * 0.058)}",
        f"M {_number(cx)} {_number(root_y)} "
        f"C {_number(cx - unit * 0.040)} {_number(root_y + unit * 0.010)} "
        f"{_number(cx - unit * 0.070)} {_number(root_y + unit * 0.022)} "
        f"{_number(cx - unit * 0.105)} {_number(root_y + unit * 0.044)}",
        f"M {_number(cx)} {_number(root_y)} "
        f"C {_number(cx + unit * 0.042)} {_number(root_y + unit * 0.008)} "
        f"{_number(cx + unit * 0.075)} {_number(root_y + unit * 0.022)} "
        f"{_number(cx + unit * 0.110)} {_number(root_y + unit * 0.040)}",
        f"M {_number(cx - unit * 0.020)} {_number(root_y + unit * 0.018)} "
        f"L {_number(cx - unit * 0.046)} {_number(root_y + unit * 0.052)}",
        f"M {_number(cx + unit * 0.020)} {_number(root_y + unit * 0.018)} "
        f"L {_number(cx + unit * 0.050)} {_number(root_y + unit * 0.050)}",
    )
    lines.append(_open("g", {"fill": "none", "stroke": root_color,
                             "stroke-linecap": "round", "stroke-linejoin": "round"}))
    for index, path in enumerate(root_paths):
        lines.append(_empty("path", {"d": path,
                                     "stroke-width": _number(stroke * (1.25 if index == 0 else 0.85))}))
    lines.append(_close("g"))

    stem_path = (
        f"M {_number(cx)} {_number(root_y)} "
        f"C {_number(cx - unit * 0.035)} {_number(root_y - (root_y - stem_top) * 0.35)} "
        f"{_number(cx + unit * 0.038)} {_number(root_y - (root_y - stem_top) * 0.72)} "
        f"{_number(cx)} {_number(stem_top)}"
    )
    lines.append(_empty("path", {"d": stem_path, "fill": "none", "stroke": leaf_dark,
                                 "stroke-width": _number(stroke * 3.2),
                                 "stroke-linecap": "round"}))
    lines.append(_empty("path", {"d": stem_path, "fill": "none", "stroke": leaf_light,
                                 "stroke-width": _number(stroke * 0.9),
                                 "stroke-linecap": "round", "opacity": "0.8"}))

    stem_length = root_y - stem_top
    leaf_specs = (
        (0.40, -1, 0.245, 0.145),
        (0.61, 1, 0.215, 0.125),
        (0.76, -1, 0.145, 0.090),
    )
    for position, side, length_factor, height_factor in leaf_specs:
        y = stem_top + stem_length * position
        length = unit * length_factor
        leaf_height = unit * height_factor
        lines.append(_empty("path", {
            "d": _leaf_path(cx, y, side, length, leaf_height),
            "fill": "url(#leafGradient)", "stroke": outline,
            "stroke-width": _number(stroke), "stroke-linejoin": "round",
        }))
        lines.append(_empty("path", {
            "d": _leaf_vein(cx, y, side, length, leaf_height), "fill": "none",
            "stroke": leaf_light, "stroke-width": _number(stroke * 0.65),
            "stroke-linecap": "round", "opacity": "0.85",
        }))

    if bloom == "star":
        points = []
        for index in range(petals * 2):
            angle = -math.pi / 2 + index * math.pi / petals
            radius = flower_radius if index % 2 == 0 else flower_radius * 0.47
            points.append((cx + math.cos(angle) * radius, bloom_y + math.sin(angle) * radius))
        path = "M " + " L ".join(f"{_number(x)} {_number(y)}" for x, y in points) + " Z"
        lines.append(_empty("path", {
            "d": path, "fill": "url(#petalGradient)", "stroke": outline,
            "stroke-width": _number(stroke * 1.25), "stroke-linejoin": "round",
        }))
        lines.append(_empty("path", {
            "d": f"M {_number(cx)} {_number(bloom_y - flower_radius * 0.74)} "
                 f"L {_number(cx + flower_radius * 0.16)} {_number(bloom_y - flower_radius * 0.18)}",
            "fill": "none", "stroke": "#ffffff", "stroke-width": _number(stroke),
            "stroke-linecap": "round", "opacity": "0.34",
        }))
        center_radius = flower_radius * 0.30
    else:
        for index in range(petals):
            angle = 2 * math.pi * index / petals - math.pi / 2
            if bloom == "daisy":
                orbit = flower_radius * 0.57
                petal_x = cx + math.cos(angle) * orbit
                petal_y = bloom_y + math.sin(angle) * orbit
                lines.append(_empty("ellipse", {
                    "cx": _number(petal_x), "cy": _number(petal_y),
                    "rx": _number(flower_radius * 0.245),
                    "ry": _number(flower_radius * 0.50),
                    "fill": "url(#petalGradient)" if index % 2 == 0 else primary,
                    "stroke": _mix(primary, outline, 0.35),
                    "stroke-width": _number(stroke * 0.72),
                    "transform": f"rotate({_number(math.degrees(angle) + 90)} "
                                 f"{_number(petal_x)} {_number(petal_y)})",
                }))
            else:
                orbit = flower_radius * 0.57
                petal_x = cx + math.cos(angle) * orbit
                petal_y = bloom_y + math.sin(angle) * orbit
                lines.append(_empty("circle", {
                    "cx": _number(petal_x), "cy": _number(petal_y),
                    "r": _number(flower_radius * 0.35),
                    "fill": "url(#petalGradient)" if index % 3 else _mix(primary, "#ffffff", 0.20),
                    "stroke": _mix(primary, outline, 0.35),
                    "stroke-width": _number(stroke * 0.70),
                }))
        center_radius = flower_radius * (0.36 if bloom == "daisy" else 0.40)
        lines.append(_empty("ellipse", {
            "cx": _number(cx - flower_radius * 0.19),
            "cy": _number(bloom_y - flower_radius * 0.27),
            "rx": _number(flower_radius * 0.18), "ry": _number(flower_radius * 0.10),
            "fill": "#ffffff", "opacity": "0.30",
            "transform": f"rotate(-35 {_number(cx - flower_radius * 0.19)} "
                         f"{_number(bloom_y - flower_radius * 0.27)})",
        }))

    lines.append(_empty("circle", {
        "cx": _number(cx), "cy": _number(bloom_y), "r": _number(center_radius),
        "fill": "url(#centerGradient)", "stroke": outline,
        "stroke-width": _number(stroke),
    }))
    for dx, dy, radius, opacity in (
        (-0.11, -0.12, 0.070, "0.58"),
        (0.10, -0.07, 0.045, "0.40"),
        (0.02, 0.12, 0.035, "0.30"),
    ):
        lines.append(_empty("circle", {
            "cx": _number(cx + flower_radius * dx),
            "cy": _number(bloom_y + flower_radius * dy),
            "r": _number(flower_radius * radius), "fill": "#ffffff", "opacity": opacity,
        }))
    lines.append(_close("svg"))
    anchor = {"name": "root", "x": round(cx, 3), "y": round(root_y, 3)}
    return "\n".join(lines) + "\n", anchor


def _pot_body_path(shape, cx, top, bottom, half_width, unit):
    left = cx - half_width * 0.88
    right = cx + half_width * 0.88
    if shape == "square":
        lower_left = cx - half_width * 0.66
        lower_right = cx + half_width * 0.66
        radius = unit * 0.045
        return (
            f"M {_number(left)} {_number(top)} L {_number(lower_left)} {_number(bottom - radius)} "
            f"Q {_number(lower_left)} {_number(bottom)} {_number(lower_left + radius)} {_number(bottom)} "
            f"L {_number(lower_right - radius)} {_number(bottom)} "
            f"Q {_number(lower_right)} {_number(bottom)} {_number(lower_right)} {_number(bottom - radius)} "
            f"L {_number(right)} {_number(top)} Z"
        )
    if shape == "bowl":
        return (
            f"M {_number(left)} {_number(top)} "
            f"C {_number(left)} {_number(top + (bottom - top) * 0.62)} "
            f"{_number(cx - half_width * 0.56)} {_number(bottom)} "
            f"{_number(cx)} {_number(bottom)} "
            f"C {_number(cx + half_width * 0.56)} {_number(bottom)} "
            f"{_number(right)} {_number(top + (bottom - top) * 0.62)} "
            f"{_number(right)} {_number(top)} Z"
        )
    if shape == "crescent":
        return (
            f"M {_number(left)} {_number(top)} "
            f"C {_number(cx - half_width * 0.52)} {_number(top + (bottom - top) * 0.12)} "
            f"{_number(cx + half_width * 0.42)} {_number(top + (bottom - top) * 0.12)} "
            f"{_number(right)} {_number(top)} "
            f"C {_number(cx + half_width * 0.10)} {_number(top + (bottom - top) * 0.52)} "
            f"{_number(cx + half_width * 0.67)} {_number(bottom - (bottom - top) * 0.20)} "
            f"{_number(cx + half_width * 0.45)} {_number(bottom)} "
            f"C {_number(cx + half_width * 0.05)} {_number(bottom + unit * 0.045)} "
            f"{_number(cx - half_width * 0.72)} {_number(bottom + unit * 0.030)} "
            f"{_number(cx - half_width * 0.61)} {_number(bottom - (bottom - top) * 0.20)} "
            f"C {_number(cx - half_width * 0.48)} {_number(bottom - (bottom - top) * 0.43)} "
            f"{_number(cx - half_width * 0.14)} {_number(top + (bottom - top) * 0.28)} "
            f"{_number(left)} {_number(top)} Z"
        )
    return (
        f"M {_number(left)} {_number(top)} "
        f"C {_number(cx - half_width * 0.99)} {_number(top + (bottom - top) * 0.34)} "
        f"{_number(cx - half_width * 0.70)} {_number(bottom - (bottom - top) * 0.18)} "
        f"{_number(cx - half_width * 0.52)} {_number(bottom)} "
        f"Q {_number(cx)} {_number(bottom + unit * 0.045)} "
        f"{_number(cx + half_width * 0.52)} {_number(bottom)} "
        f"C {_number(cx + half_width * 0.70)} {_number(bottom - (bottom - top) * 0.18)} "
        f"{_number(cx + half_width * 0.99)} {_number(top + (bottom - top) * 0.34)} "
        f"{_number(right)} {_number(top)} Z"
    )


def _pot_svg(width, height, shape, palette):
    primary = palette["primary"]
    secondary = palette["secondary"]
    accent = palette["accent"]
    outline = palette["outline"]
    cx = width / 2
    unit = min(width, height)
    soil_y = height * 0.24
    half_width = min(width * 0.38, unit * 0.40)
    top = soil_y + unit * 0.015
    if shape == "bowl":
        bottom = min(height * 0.78, top + unit * 0.48)
    else:
        bottom = min(height * 0.89, top + unit * 0.78)
    stroke = max(1.5, unit * 0.010)
    body_path = _pot_body_path(shape, cx, top, bottom, half_width, unit)
    rim_y_radius = unit * 0.064
    soil_y_radius = unit * 0.041
    shadow_y = min(height * 0.94, bottom + unit * 0.07)

    lines = [
        _open("svg", {
            "xmlns": "http://www.w3.org/2000/svg", "width": str(width),
            "height": str(height), "viewBox": f"0 0 {width} {height}",
        }),
        _open("defs"),
    ]
    lines += _gradient("bodyGradient", _mix(primary, "#ffffff", 0.34), primary,
                       _mix(primary, outline, 0.28))
    lines += _gradient("rimGradient", _mix(secondary, "#ffffff", 0.30), secondary,
                       _mix(secondary, outline, 0.28))
    lines += _gradient("soilGradient", _mix(accent, "#ffffff", 0.20), accent,
                       _mix(accent, outline, 0.35), radial=True)
    lines += [
        _open("clipPath", {"id": "bodyClip"}),
        _empty("path", {"d": body_path}),
        _close("clipPath"),
        _close("defs"),
    ]

    lines.append(_empty("ellipse", {
        "cx": _number(cx), "cy": _number(shadow_y),
        "rx": _number(half_width * 0.94), "ry": _number(unit * 0.035),
        "fill": outline, "opacity": "0.18",
    }))
    lines.append(_empty("path", {"d": body_path, "fill": "url(#bodyGradient)"}))

    band_y = top + (bottom - top) * 0.60
    lines.append(_open("g", {"clip-path": "url(#bodyClip)"}))
    lines.append(_empty("path", {
        "d": f"M {_number(cx - half_width * 1.10)} {_number(band_y)} "
             f"Q {_number(cx)} {_number(band_y + unit * 0.070)} "
             f"{_number(cx + half_width * 1.10)} {_number(band_y)}",
        "fill": "none", "stroke": secondary,
        "stroke-width": _number(unit * 0.038), "opacity": "0.72",
    }))
    lines.append(_empty("path", {
        "d": f"M {_number(cx - half_width * 1.10)} {_number(band_y + unit * 0.035)} "
             f"Q {_number(cx)} {_number(band_y + unit * 0.100)} "
             f"{_number(cx + half_width * 1.10)} {_number(band_y + unit * 0.035)}",
        "fill": "none", "stroke": _mix(accent, "#ffffff", 0.22),
        "stroke-width": _number(unit * 0.009), "opacity": "0.72",
    }))
    lines.append(_empty("path", {
        "d": f"M {_number(cx - half_width * 0.50)} {_number(top + unit * 0.06)} "
             f"C {_number(cx - half_width * 0.72)} {_number(top + (bottom - top) * 0.32)} "
             f"{_number(cx - half_width * 0.48)} {_number(bottom - unit * 0.12)} "
             f"{_number(cx - half_width * 0.30)} {_number(bottom - unit * 0.06)}",
        "fill": "none", "stroke": "#ffffff", "stroke-width": _number(unit * 0.030),
        "stroke-linecap": "round", "opacity": "0.22",
    }))
    lines.append(_empty("ellipse", {
        "cx": _number(cx + half_width * 0.42), "cy": _number(bottom),
        "rx": _number(half_width * 0.66), "ry": _number(unit * 0.10),
        "fill": _mix(primary, outline, 0.35), "opacity": "0.20",
    }))
    lines.append(_close("g"))
    lines.append(_empty("path", {
        "d": body_path, "fill": "none", "stroke": outline,
        "stroke-width": _number(stroke * 1.35), "stroke-linejoin": "round",
    }))

    rim_group = {"transform": f"rotate(-5 {_number(cx)} {_number(soil_y)})"} if shape == "crescent" else {}
    lines.append(_open("g", rim_group))
    if shape == "square":
        lines.append(_empty("rect", {
            "x": _number(cx - half_width), "y": _number(soil_y - rim_y_radius),
            "width": _number(half_width * 2), "height": _number(rim_y_radius * 2),
            "rx": _number(unit * 0.025), "fill": "url(#rimGradient)",
            "stroke": outline, "stroke-width": _number(stroke * 1.2),
        }))
        lines.append(_empty("rect", {
            "x": _number(cx - half_width * 0.82), "y": _number(soil_y - soil_y_radius),
            "width": _number(half_width * 1.64), "height": _number(soil_y_radius * 2),
            "rx": _number(unit * 0.018), "fill": "url(#soilGradient)",
            "stroke": _mix(accent, outline, 0.40), "stroke-width": _number(stroke * 0.70),
        }))
    else:
        lines.append(_empty("ellipse", {
            "cx": _number(cx), "cy": _number(soil_y),
            "rx": _number(half_width), "ry": _number(rim_y_radius),
            "fill": "url(#rimGradient)", "stroke": outline,
            "stroke-width": _number(stroke * 1.2),
        }))
        lines.append(_empty("ellipse", {
            "cx": _number(cx), "cy": _number(soil_y),
            "rx": _number(half_width * 0.82), "ry": _number(soil_y_radius),
            "fill": "url(#soilGradient)",
            "stroke": _mix(accent, outline, 0.40), "stroke-width": _number(stroke * 0.70),
        }))
    for dx, dy, radius in (
        (-0.48, -0.10, 0.026), (-0.22, 0.16, 0.020),
        (0.05, -0.17, 0.022), (0.34, 0.12, 0.027), (0.56, -0.08, 0.017),
    ):
        lines.append(_empty("circle", {
            "cx": _number(cx + half_width * dx),
            "cy": _number(soil_y + unit * dy * 0.10),
            "r": _number(unit * radius), "fill": _mix(accent, "#ffffff", 0.28),
            "opacity": "0.64",
        }))
    lines.append(_empty("path", {
        "d": f"M {_number(cx - half_width * 0.72)} {_number(soil_y - rim_y_radius * 0.40)} "
             f"Q {_number(cx)} {_number(soil_y - rim_y_radius * 1.12)} "
             f"{_number(cx + half_width * 0.72)} {_number(soil_y - rim_y_radius * 0.40)}",
        "fill": "none", "stroke": "#ffffff", "stroke-width": _number(stroke * 0.80),
        "stroke-linecap": "round", "opacity": "0.34",
    }))
    lines.append(_close("g"))
    lines.append(_close("svg"))
    anchor = {"name": "soil_line", "x": round(cx, 3), "y": round(soil_y, 3)}
    return "\n".join(lines) + "\n", anchor


def _palette_from(args):
    return {
        "primary": args.primary,
        "secondary": args.secondary,
        "accent": args.accent,
        "outline": args.outline,
    }


def _lexists(path):
    return os.path.lexists(os.fspath(path))


def _write_exclusive(path, data):
    descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o666)
    with os.fdopen(descriptor, "wb") as stream:
        stream.write(data)


def _write_pair(directory, item_id, svg_data, json_data):
    directory.mkdir(parents=True, exist_ok=True)
    if not directory.is_dir():
        raise OutputError(f"output path is not a directory: {directory}")
    base = directory.resolve()
    svg_path = base / f"{item_id}.svg"
    json_path = base / f"{item_id}.json"
    if svg_path.parent != base or json_path.parent != base:
        raise OutputError("refusing an output path outside the requested directory")
    for path in (svg_path, json_path):
        if _lexists(path):
            raise OutputError(f"refusing to overwrite existing file: {path}")
    created = []
    try:
        for path, data in ((svg_path, svg_data), (json_path, json_data)):
            _write_exclusive(path, data)
            created.append(path)
    except Exception:
        for path in reversed(created):
            try:
                path.unlink()
            except OSError:
                pass
        raise
    return svg_path, json_path


def generate(args):
    palette = _palette_from(args)
    if args.kind == "plant":
        svg_text, anchor = _plant_svg(args.width, args.height, args.petals, args.bloom, palette)
        parameters = {"bloom": args.bloom, "petals": args.petals, "palette": palette}
    else:
        svg_text, anchor = _pot_svg(args.width, args.height, args.shape, palette)
        parameters = {"shape": args.shape, "palette": palette}
    svg_data = svg_text.encode("utf-8")
    metadata = {
        "id": args.id,
        "kind": args.kind,
        "dimensions": {"width": args.width, "height": args.height},
        "bytes": len(svg_data),
        "sha256": hashlib.sha256(svg_data).hexdigest(),
        "anchor": anchor,
        "generator": GENERATOR,
        "version": VERSION,
        "license": LICENSE,
        "parameters": parameters,
    }
    json_data = (json.dumps(metadata, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    return _write_pair(args.out, args.id, svg_data, json_data)


def main(argv=None):
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        svg_path, json_path = generate(args)
    except (OutputError, OSError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    print(f"OK {svg_path}")
    print(f"OK {json_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())