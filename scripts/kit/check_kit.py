"""Checks the Brasa download kit built by build_kit.py.

Usage: python scripts/kit/check_kit.py dist
Exits 1 with one line per problem, 0 with "kit OK".
"""
import sys
import zipfile
from pathlib import Path

from fontTools.ttLib import TTFont

STATIC = {"Thin": 100, "Light": 300, "Regular": 400, "SemiBold": 600, "Black": 900}
FILES = (
    ["Brasa-Variable.ttf", "web/brasa.woff2", "web/brasa.css", "OFL.txt", "FONTLOG.txt", "README.txt"]
    + ["static/Brasa-%s.ttf" % s for s in STATIC]
)
# Names a user sees in font menus: none may still say Fraunces.
FAMILY_IDS = (1, 3, 4, 6, 16, 17, 21, 22, 25)
SPANISH = "ñÑáéíóúÁÉÍÓÚüÜ¿¡«»€—“”"


def name(font, name_id):
    rec = font["name"].getName(name_id, 3, 1, 0x409)
    return str(rec) if rec else ""


def check_font(path, problems):
    font = TTFont(path)
    where = path.name
    family = name(font, 16) or name(font, 1)
    if family != "Brasa":
        problems.append("%s: family is %r, want 'Brasa'" % (where, family))
    for i in FAMILY_IDS:
        if "Fraunces" in name(font, i):
            problems.append("%s: name ID %d still says Fraunces: %r" % (where, i, name(font, i)))
    if "Fraunces Project Authors" not in name(font, 0):
        problems.append("%s: copyright must keep 'The Fraunces Project Authors'" % where)
    if "Open Font License" not in name(font, 13):
        problems.append("%s: license description (ID 13) missing OFL" % where)
    if font["OS/2"].fsType != 0:
        problems.append("%s: fsType %d, want 0 (installable)" % (where, font["OS/2"].fsType))
    cmap = font.getBestCmap()
    missing = [c for c in SPANISH if ord(c) not in cmap]
    if missing:
        problems.append("%s: missing glyphs %s" % (where, "".join(missing)))
    return font


def main(dist):
    dist = Path(dist)
    kit = dist / "brasa"
    problems = []

    for rel in FILES:
        if not (kit / rel).is_file():
            problems.append("missing %s" % rel)
    if problems:
        return problems

    var = check_font(kit / "Brasa-Variable.ttf", problems)
    axes = {a.axisTag for a in var["fvar"].axes} if "fvar" in var else set()
    if axes != {"opsz", "wght", "SOFT", "WONK"}:
        problems.append("Brasa-Variable.ttf: axes %s, want opsz wght SOFT WONK" % sorted(axes))

    ps_names = set()
    for style, weight in STATIC.items():
        path = kit / "static" / ("Brasa-%s.ttf" % style)
        font = check_font(path, problems)
        if "fvar" in font or "gvar" in font:
            problems.append("%s: still variable" % path.name)
        if font["OS/2"].usWeightClass != weight:
            problems.append("%s: weight class %d, want %d" % (path.name, font["OS/2"].usWeightClass, weight))
        style_name = name(font, 17) or name(font, 2)
        if style_name != style:
            problems.append("%s: style name %r, want %r" % (path.name, style_name, style))
        ps_names.add(name(font, 6))
    if len(ps_names) != len(STATIC):
        problems.append("static fonts share PostScript names: %s" % sorted(ps_names))

    woff = check_font(kit / "web" / "brasa.woff2", problems)
    if woff.flavor != "woff2":
        problems.append("web/brasa.woff2 is not woff2")
    css = (kit / "web" / "brasa.css").read_text(encoding="utf-8")
    for needle in ('font-family: "Brasa"', 'url("brasa.woff2")', "font-weight: 100 900"):
        if needle not in css:
            problems.append("web/brasa.css lacks %s" % needle)

    if not (kit / "OFL.txt").read_text(encoding="utf-8").startswith("Copyright"):
        problems.append("OFL.txt does not start with the copyright line")
    fontlog = (kit / "FONTLOG.txt").read_text(encoding="utf-8")
    for needle in ("Fraunces", "github.com/undercasetype/Fraunces", "google/fonts"):
        if needle not in fontlog:
            problems.append("FONTLOG.txt lacks %s" % needle)

    zip_path = dist / "brasa.zip"
    if not zip_path.is_file():
        problems.append("missing brasa.zip")
    else:
        names = set(zipfile.ZipFile(zip_path).namelist())
        for rel in FILES:
            if "brasa/" + rel not in names:
                problems.append("brasa.zip lacks brasa/%s" % rel)
    return problems


if __name__ == "__main__":
    found = main(sys.argv[1] if len(sys.argv) > 1 else "dist")
    for p in found:
        print(p)
    print("kit OK" if not found else "kit FAILED (%d)" % len(found))
    sys.exit(1 if found else 0)
