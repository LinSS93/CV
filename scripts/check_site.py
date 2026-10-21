"""Guard the three-page shell: shared styles, local icons, anchors, type floor and footer links."""
import posixpath
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
pages = [
    "index.html",
    "pages/memory_chip_price_analysis.html",
    "pages/china_phone_market_analysis.html",
]
shared = {"assets/theme.css", "assets/site.css", "assets/editorial.css"}


def attr(tag, name):
    match = re.search(rf'\b{name}="([^"]*)"', tag, re.I)
    return match.group(1) if match else ""


def local_target(page, href):
    path = href.split("#", 1)[0].split("?", 1)[0]
    if not path or path.startswith(("http://", "https://", "//", "mailto:", "tel:", "data:")):
        return None
    return posixpath.normpath(posixpath.join(posixpath.dirname(page), path))


def read(relative):
    return (root / relative).read_text(encoding="utf-8")


css_files = set()
page_ids = {}
for page in pages:
    html = read(page)
    ids = re.findall(r'\bid="([^"]+)"', html)
    assert len(ids) == len(set(ids)), f"{page}: duplicate id"
    id_set = set(ids)
    page_ids[page] = id_set

    targets = re.findall(r'href="#([^"]+)"', html)
    assert all(target in id_set for target in targets), f"{page}: unresolved fragment {set(targets) - id_set}"

    symbols = set(re.findall(r'<symbol\b[^>]*\bid="([^"]+)"', html))
    uses = re.findall(r'<use\b[^>]*\b(?:href|xlink:href)="#([^"]+)"', html)
    assert all(target in symbols for target in uses), f"{page}: unresolved icon {set(uses) - symbols}"
    assert "<iconify-icon" not in html.lower() and "api.iconify.design" not in html.lower(), f"{page}: remote icon runtime"

    tags = re.findall(r"<(?:script|link)\b[^>]*>", html, re.I)
    for tag in tags:
        tag_lower = tag.lower()
        if tag_lower.startswith("<link") and attr(tag, "rel").lower() != "stylesheet":
            continue
        url = attr(tag, "src") or attr(tag, "href")
        assert not url.lower().startswith(("http://", "https://", "//")), f"{page}: remote asset {url}"
        assert not re.search(r"cdn\.|unpkg|jsdelivr|iconify", url, re.I), f"{page}: CDN asset {url}"

    stylesheets = {
        local_target(page, attr(tag, "href"))
        for tag in tags
        if tag.lower().startswith("<link") and attr(tag, "rel").lower() == "stylesheet"
    }
    assert shared <= stylesheets, f"{page}: missing shared styles {shared - stylesheets}"
    css_files.update(path for path in stylesheets if path)

    for block in re.findall(r"<style\b[^>]*>(.*?)</style>", html, re.S):
        css_files.add(f"{page}#inline")

    for href in re.findall(r'href="([^"]*#[^"]+)"', html):
        fragment = href.split("#", 1)[1]
        target = local_target(page, href)
        if target in page_ids:
            assert fragment in page_ids[target], f"{page}: {href} fragment missing on {target}"

    footer = re.search(r"<footer\b[^>]*>(.*?)</footer>", html, re.S)
    assert footer, f"{page}: missing footer"
    footer_targets = {local_target(page, href) for href in re.findall(r'href="([^"]+)"', footer.group(1))}
    expected = {other for other in pages if other != page}
    assert expected <= footer_targets, f"{page}: footer misses {expected - footer_targets}"

inline_css = {}
for page in pages:
    html = read(page)
    blocks = re.findall(r"<style\b[^>]*>(.*?)</style>", html, re.S)
    if blocks:
        inline_css[f"{page}#inline"] = "\n".join(blocks)

for css_path in sorted(css_files):
    css = inline_css.get(css_path)
    if css is None:
        css = read(css_path)
    for value in re.findall(r"font-size\s*:\s*([^;}]+)", css):
        for size in re.findall(r"(\d+(?:\.\d+)?)px", value):
            assert float(size) >= 14, f"{css_path}: font-size below 14px ({value.strip()})"

for report_css in ["pages/memory-market/report.css", "pages/phone-market/report.css"]:
    css = read(report_css)
    for value in re.findall(r"border-radius\s*:\s*([^;}]+)", css):
        for size in re.findall(r"(\d+(?:\.\d+)?)px", value):
            assert float(size) in (0, 2), f"{report_css}: rounded corner {value.strip()}"
    assert "reading-progress" not in css or report_css.startswith("pages/memory"), f"{report_css}: dead reading progress"

print("PASS: shared styles, local icons, anchors, 14px type floor, square corners and footer matrix")
