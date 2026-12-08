from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
from xml.parsers import expat
from io import BytesIO

def validate_xml(source):
    parser = expat.ParserCreate()

    def reject_doctype(*args):
        raise ValueError("DOCTYPE is not permitted")

    parser.StartDoctypeDeclHandler = reject_doctype
    parser.ExternalEntityRefHandler = lambda *args: 0
    parser.SetParamEntityParsing(expat.XML_PARAM_ENTITY_PARSING_NEVER)
    parser.ParseFile(source)

def check_xml_safety():
    validate_xml(BytesIO(b'<svg xmlns="http://www.w3.org/2000/svg"/>'))
    for data in (
        b'<!DOCTYPE svg [<!ENTITY x "blocked">]><svg>&x;</svg>',
        b'<!DOCTYPE svg SYSTEM "file:///not-accessed"><svg/>',
        b'<svg>',
    ):
        try:
            validate_xml(BytesIO(data))
        except (ValueError, expat.ExpatError):
            continue
        raise RuntimeError("Unsafe or invalid XML was accepted")

check_xml_safety()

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
for p in [*Path("assets").glob("*.svg"), Path("sitemap.xml")]:
    with p.open("rb") as source:
        validate_xml(source)
print(f"Validated {len(pages)} HTML pages, local paths, fragment IDs, SVG/XML and PDF signatures.")
