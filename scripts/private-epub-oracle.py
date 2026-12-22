"""Build a local-only EPUB oracle using Python's ZIP/XML stdlib.
Usage: python3 scripts/private-epub-oracle.py /private/epubs
The directory must be outside the checkout. Never commit or upload its manifest.
"""
import hashlib
import json
import pathlib
import posixpath
import re
import sys
import urllib.parse
import zipfile
import xml.etree.ElementTree as ET

def paragraph_text(element):
    # ElementTree.itertext() omits XHTML line breaks between adjacent words.
    # Preserve their whitespace without adding spaces around inline spans.
    yield element.text or ""
    for child in element:
        if child.tag.rsplit("}", 1)[-1] == "br":
            yield "\n"
        else:
            yield from paragraph_text(child)
        yield child.tail or ""


root = pathlib.Path(sys.argv[1]).resolve()
repo = pathlib.Path(__file__).resolve().parent.parent
if root == repo or repo in root.parents:
    raise SystemExit("Use a private corpus directory outside the checkout.")
samples = []
for path in sorted(root.glob("*.epub")):
    if not path.is_file() or path.is_symlink() or not 0 < path.stat().st_size <= 32 * 1024 * 1024:
        raise SystemExit("Unsupported private source size or type.")
    with zipfile.ZipFile(path) as z:
        if len(z.infolist()) > 4096 or sum(x.file_size for x in z.infolist()) > 128 * 1024 * 1024:
            raise SystemExit("Private source exceeds archive budget.")
        if len(z.namelist()) != len(set(z.namelist())):
            raise SystemExit("Duplicate archive entries.")
        files = {name: hashlib.sha256(z.read(name)).hexdigest() for name in z.namelist()}
        container = ET.fromstring(z.read("META-INF/container.xml"))
        opf_path = container.find(".//{*}rootfile").attrib["full-path"]
        opf = ET.fromstring(z.read(opf_path))
        manifest = {x.attrib["id"]: x.attrib["href"] for x in opf.findall(".//{*}manifest/{*}item")}
        spine = [posixpath.normpath(posixpath.join(posixpath.dirname(opf_path), urllib.parse.unquote(manifest[x.attrib["idref"]])))
                 for x in opf.findall(".//{*}spine/{*}itemref")]
        # The oracle uses an actual long paragraph, not a generated line.
        section_markers = []
        chapter_index = 0
        marker = ""
        for i, section in enumerate(spine, 1):
            # Resolve the XHTML legacy character without fetching its DTD.
            xml = z.read(section)
            if re.search(rb"<!ENTITY|<!DOCTYPE[^>]*\[", xml, re.I):
                raise SystemExit("Custom XML entities are not supported by this oracle.")
            xml = re.sub(rb"<!DOCTYPE\s+[^>]*>", b"", xml, flags=re.I)
            xml = re.sub(rb"<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|&nbsp;",
                         lambda m: b"&#160;" if m.group() == b"&nbsp;" else m.group(), xml)
            doc = ET.fromstring(xml)
            first = last = ""
            for p in doc.findall(".//{*}body//{*}p"):
                text = " ".join("".join(paragraph_text(p)).split())
                if len(text) > 30:
                    first = first or text[:60]
                    last = text[-60:]
                if not marker and len(text) >= 80:
                    chapter_index, marker = i, text[:70]
            section_markers.append([first, last] if first else [])
        if not marker:
            raise SystemExit("No independent readable paragraph found.")
        samples.append({"file": path.name, "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                        "entries": files, "spineCount": len(spine), "chapterIndex": chapter_index,
                        "marker": marker, "sectionMarkers": section_markers})
if not samples:
    raise SystemExit("No real EPUB samples found.")
(root / "keyv-private-oracle.json").write_text(json.dumps(samples, ensure_ascii=False), encoding="utf8")
print(f"Private oracle created for {len(samples)} EPUBs; no book content printed.")
