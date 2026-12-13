"""Check local page/asset references and sitemap coverage without dependencies."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = []
        self.refs = []
        self.tags = Counter()
        self.canonical = None
        self.redirect = False
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags[tag] += 1
        if "id" in attrs:
            self.ids.append(attrs["id"])
        for key in ("href", "src"):
            if key in attrs:
                self.refs.append(attrs[key])
        if "srcset" in attrs:
            self.refs.extend(item.strip().split()[0] for item in attrs["srcset"].split(","))
        self.refs.extend(re.findall(r"url\(['\"]?([^)'\"]+)", attrs.get("style", "")))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href")
        if tag == "meta" and attrs.get("http-equiv", "").lower() == "refresh":
            self.redirect = True


pages = {p.resolve(): Page(p) for p in ROOT.rglob("*.html") if ".git" not in p.parts}
errors = []
references = 0


def check_reference(source, ref):
    global references
    parts = urlsplit(ref)
    if parts.scheme or parts.netloc:
        return
    references += 1
    if parts.path.startswith("/"):
        target = ROOT / unquote(parts.path.lstrip("/"))
    else:
        target = source.parent / unquote(parts.path) if parts.path else source
    target = target.resolve()
    if target.is_dir():
        target /= "index.html"
    if not target.is_file():
        errors.append(f"{source.relative_to(ROOT)}: missing file {ref}")
    elif parts.fragment and target in pages and unquote(parts.fragment) not in pages[target].ids:
        errors.append(f"{source.relative_to(ROOT)}: missing anchor {ref}")


for path, page in pages.items():
    for ref in page.refs:
        check_reference(path, ref)
    for ident, count in Counter(page.ids).items():
        if count > 1:
            errors.append(f"{path.relative_to(ROOT)}: duplicate id {ident}")
    if not page.redirect:
        for tag in ("h1", "main", "header", "footer"):
            if page.tags[tag] != 1:
                errors.append(f"{path.relative_to(ROOT)}: expected one {tag}, found {page.tags[tag]}")
        if not page.canonical:
            errors.append(f"{path.relative_to(ROOT)}: missing canonical URL")

for css in ROOT.rglob("*.css"):
    for ref in re.findall(r"url\(['\"]?([^)'\"]+)", css.read_text(encoding="utf-8")):
        check_reference(css, ref)

canonical_urls = [p.canonical for p in pages.values() if not p.redirect]
if len(canonical_urls) != len(set(canonical_urls)):
    errors.append("Content pages share a canonical URL")
sitemap = ET.parse(ROOT / "sitemap.xml")
locations = [n.text for n in sitemap.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
if set(locations) != set(canonical_urls):
    errors.append(f"Sitemap coverage mismatch: {set(locations).symmetric_difference(canonical_urls)}")
if len(locations) != len(set(locations)):
    errors.append("Sitemap has duplicate entries")

media = json.loads((ROOT / "assets/data/website-update-media.json").read_text(encoding="utf-8"))
for item in media:
    for key in ("src", "thumb"):
        if key in item and not (ROOT / item[key]).is_file():
            errors.append(f"Media inventory: missing {item[key]}")
    if not item["width"] > 0 or not item["height"] > 0:
        errors.append(f"Media inventory: invalid dimensions for {item['src']}")

if errors:
    print("\n".join(errors))
    raise SystemExit(1)
print(f"PASS: {len(pages)} HTML pages, {references} local references, {len(locations)} sitemap entries, {len(media)} supplied images.")
