from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=set(); self.links=[]; self.lang=None; self.title=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="html": self.lang=a.get("lang")
        if tag=="title": self.title=True
        if "id" in a:
            assert a["id"] not in self.ids, a["id"]
            self.ids.add(a["id"])
        for key in ("href","src"):
            if key in a: self.links.append(a[key])
        if tag=="img": assert "alt" in a
pages={}
for p in Path(".").rglob("*.html"):
    parser=Page(); parser.feed(p.read_text(encoding="utf-8")); assert parser.lang in ("es","en") and parser.title, p
    pages[p.resolve()]=parser
for p,parser in pages.items():
    for link in parser.links:
        u=urlsplit(link)
        if u.scheme or u.netloc: continue
        target=(Path(".").resolve()/unquote(u.path.lstrip("/"))) if u.path.startswith("/") else (p.parent/unquote(u.path) if u.path else p)
        if target.is_dir(): target=target/"index.html"
        assert target.exists(), (p,link)
        if u.fragment and target.resolve() in pages: assert u.fragment in pages[target.resolve()].ids, (p,link)
for p in ("src/resources/CV.pdf","src/resources/CV-EN.pdf"):
    assert Path(p).read_bytes().startswith(b"%PDF-"), p
for p in Path("assets").glob("*.svg"): ET.parse(p)
ET.parse("sitemap.xml")
print(f"Validated {len(pages)} HTML pages, local paths, fragment IDs, SVG/XML and PDF signatures.")
