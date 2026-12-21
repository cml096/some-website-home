"""Builds the Brasa download kit: Fraunces (OFL 1.1) subset for English and
Spanish, renamed "Brasa", as a variable TTF, five static TTFs, a web woff2
with CSS, the license and a FONTLOG. Output: dist/brasa/ and dist/brasa.zip.

Usage: python scripts/kit/build_kit.py SOURCE.ttf OFL.txt COMMIT VERSION
"""
import io
import shutil
import sys
import zipfile
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

UNICODES = "U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-203A,U+20AC"
STATIC = {"Thin": 100, "Light": 300, "Regular": 400, "SemiBold": 600, "Black": 900}
STATIC_OPSZ = 72  # display-friendly optical size; the variable font covers 9-144
CREDIT_IDS = (0, 5, 10, 13, 14)  # copyright, version, description, license keep "Fraunces"
DESCRIPTION = (
    "Brasa is Fraunces by Undercase Type, subset for English and Spanish and renamed. "
    "It is not endorsed by Undercase Type or the Fraunces Project Authors."
)
ROOT = Path(__file__).resolve().parent


def set_name(font, name_id, value):
    font["name"].setName(value, name_id, 3, 1, 0x409)


def drop_name(font, name_id):
    font["name"].removeNames(nameID=name_id)


def subset_variable(source):
    font = TTFont(source, recalcTimestamp=False)
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.notdef_outline = True
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=subset.parse_unicodes(UNICODES))
    sub.subset(font)
    return font


def rename_variable(font, version):
    font["name"].removeNames(platformID=1)  # keep only Windows names, one source of truth
    for rec in list(font["name"].names):
        if rec.nameID not in CREDIT_IDS:  # includes fvar instance PostScript names
            rec.string = str(rec).replace("Fraunces", "Brasa")
    set_name(font, 3, "%s;Brasa;Brasa-Variable" % version)
    set_name(font, 5, "Version %s; subset of Fraunces" % version)
    set_name(font, 10, DESCRIPTION)
    font["OS/2"].achVendID = "NONE"


def make_static(var_bytes, style, weight, version):
    font = TTFont(io.BytesIO(var_bytes), recalcTimestamp=False)
    font = instancer.instantiateVariableFont(
        font, {"wght": weight, "opsz": STATIC_OPSZ, "SOFT": 0, "WONK": 0}
    )
    regular = style == "Regular"
    set_name(font, 1, "Brasa" if regular else "Brasa %s" % style)
    set_name(font, 2, "Regular")
    set_name(font, 3, "%s;Brasa;Brasa-%s" % (version, style))
    set_name(font, 4, "Brasa %s" % style)
    set_name(font, 6, "Brasa-%s" % style)
    for name_id in (16, 17, 21, 22, 25):
        drop_name(font, name_id)
    if not regular:
        set_name(font, 16, "Brasa")
        set_name(font, 17, style)
    os2 = font["OS/2"]
    os2.usWeightClass = weight
    os2.fsSelection &= ~((1 << 0) | (1 << 5) | (1 << 6))  # not italic, not bold
    if regular:
        os2.fsSelection |= 1 << 6
    font["head"].macStyle = 0
    return font


def write_zip(kit, zip_path):
    files = sorted(p for p in kit.rglob("*") if p.is_file())
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for path in files:
            info = zipfile.ZipInfo("brasa/" + path.relative_to(kit).as_posix(), (1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            zf.writestr(info, path.read_bytes())


def main(source, ofl, commit, version):
    dist = Path("dist")
    kit = dist / "brasa"
    shutil.rmtree(kit, ignore_errors=True)
    (kit / "static").mkdir(parents=True)
    (kit / "web").mkdir()

    var = subset_variable(source)
    rename_variable(var, version)
    var.save(kit / "Brasa-Variable.ttf")
    var_bytes = (kit / "Brasa-Variable.ttf").read_bytes()

    for style, weight in STATIC.items():
        make_static(var_bytes, style, weight, version).save(kit / "static" / ("Brasa-%s.ttf" % style))

    web = TTFont(io.BytesIO(var_bytes), recalcTimestamp=False)
    web.flavor = "woff2"
    web.save(kit / "web" / "brasa.woff2")

    shutil.copyfile(ofl, kit / "OFL.txt")
    shutil.copyfile(ROOT / "brasa.css", kit / "web" / "brasa.css")
    shutil.copyfile(ROOT / "README.txt", kit / "README.txt")
    fontlog = (ROOT / "FONTLOG.txt").read_text(encoding="utf-8")
    fontlog = fontlog.replace("{VERSION}", version).replace("{COMMIT}", commit).replace("{UNICODES}", UNICODES)
    (kit / "FONTLOG.txt").write_text(fontlog, encoding="utf-8")

    write_zip(kit, dist / "brasa.zip")
    print("built %s (%d bytes)" % (dist / "brasa.zip", (dist / "brasa.zip").stat().st_size))


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    main(*sys.argv[1:])
