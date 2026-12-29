"""Validate all local page/asset links, anchors, metadata and downloadable PDFs."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
HOST = 'krautheim.me'
errors = []
external = set()

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = set()
        self.references = []
        self.canonicals = []
        self.jsonld = False
        self.jsonld_parts = []
        self.stack = []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrib):
        attrs = dict(attrib)
        if self.stack and self.stack[-1] in ('ul', 'ol') and tag != 'li':
            errors.append(f"{self.path.name}: non-list-item child in {self.stack[-1]}")
        if tag not in ('area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'):
            self.stack.append(tag)
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                errors.append(f"{self.path.name}: duplicate id {attrs['id']}")
            self.ids.add(attrs['id'])
        for key in ('href', 'src'):
            if attrs.get(key):
                self.references.append(attrs[key])
        if attrs.get('srcset'):
            self.references.extend(part.strip().split()[0] for part in attrs['srcset'].split(','))
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonicals.append(attrs.get('href'))
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.jsonld = True
        if tag == 'meta' and attrs.get('property') in ('og:url', 'og:image'):
            self.references.append(attrs['content'])

    def handle_data(self, data):
        if self.jsonld:
            self.jsonld_parts.append(data)

    def handle_endtag(self, tag):
        if self.stack and self.stack[-1] == tag:
            self.stack.pop()
        else:
            errors.append(f'{self.path.name}: unexpected closing tag {tag}')
        if tag == 'script' and self.jsonld:
            self.jsonld = False
            try:
                obj = json.loads(''.join(self.jsonld_parts))
                if obj.get('url'):
                    self.references.append(obj['url'])
                if obj.get('image'):
                    self.references.append(obj['image'])
            except (ValueError, KeyError) as exc:
                errors.append(f'{self.path.name}: invalid JSON-LD: {exc}')
            self.jsonld_parts.clear()

pages = {path.resolve(): Page(path) for path in ROOT.glob('*.html')}

def check(path, ref):
    url = urlsplit(ref)
    if url.scheme in ('mailto', 'tel', 'data'):
        return
    if url.netloc and url.hostname != HOST:
        if url.scheme == 'http':
            errors.append(f'{path.name}: insecure external URL {ref}')
        external.add(ref)
        return
    if url.scheme and url.scheme != 'https':
        errors.append(f'{path.name}: unexpected scheme {ref}')
        return
    if ref.startswith('/') or url.netloc:
        target = ROOT / unquote(url.path).lstrip('/')
    elif url.path:
        target = path.parent / unquote(url.path)
    else:
        target = path
    if target.is_dir():
        target = target / 'index.html'
    target = target.resolve()
    if not target.is_relative_to(ROOT) or not target.is_file():
        errors.append(f'{path.name}: broken local link {ref}')
    elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
        errors.append(f'{path.name}: missing anchor {ref}')

for path, page in pages.items():
    expected = f'https://{HOST}/' + ('' if path.name == 'index.html' else path.name)
    if page.canonicals != [expected]:
        errors.append(f'{path.name}: expected canonical {expected}')
    for reference in page.references:
        check(path, reference)

css = ROOT / 'styles.css'
for asset in re.findall(r'url\(["\']?([^)"\']+)["\']?\)', css.read_text()):
    check(css, asset)

sitemap = ROOT / 'sitemap.xml'
for loc in ET.parse(sitemap).findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc'):
    check(sitemap, loc.text)
    if loc.text != f'https://{HOST}/':
        errors.append(f'unexpected indexed URL: {loc.text}')
assert f'https://{HOST}/sitemap.xml' in (ROOT / 'robots.txt').read_text()
assert (ROOT / 'CNAME').read_text().strip() == HOST

for pdf in (ROOT / 'cv').glob('*.pdf'):
    if not pdf.read_bytes().startswith(b'%PDF-'):
        errors.append(f'invalid PDF: {pdf.name}')

if errors:
    print('\n'.join(errors), file=sys.stderr)
    sys.exit(1)
print(f'Validated {len(pages)} pages, local links, anchors, assets, metadata and PDFs.')
print(f'{len(external)} external URLs inventoried (not fetched; external sites may block automated requests).')
