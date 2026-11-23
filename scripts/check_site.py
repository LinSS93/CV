"""Guard the three-page shell: shared styles, local icons, anchors, type floor and footer links."""
import posixpath
import re
from pathlib import Path
from urllib.parse import unquote

root = Path(__file__).resolve().parents[1]
pages = [
    "index.html",
    "pages/memory_chip_price_analysis.html",
    "pages/china_phone_market_analysis.html",
]
shared = ["assets/theme.css", "assets/site.css", "assets/editorial.css"]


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


html_by_page = {page: read(page) for page in pages}
page_ids = {}
for page, html in html_by_page.items():
    ids = re.findall(r'\bid="([^"]+)"', html)
    assert len(ids) == len(set(ids)), f"{page}: duplicate id"
    page_ids[page] = set(ids)

css_files = set()
inline_css = {}
for page, html in html_by_page.items():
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

    stylesheets = [
        local_target(page, attr(tag, "href"))
        for tag in tags
        if tag.lower().startswith("<link") and attr(tag, "rel").lower() == "stylesheet"
    ]
    assert stylesheets[:len(shared)] == shared, f"{page}: load shared styles before page styles in order {shared}"
    css_files.update(path for path in stylesheets if path)

    scripts = [
        tag for tag in tags
        if tag.lower().startswith("<script") and local_target(page, attr(tag, "src")) == "assets/reveal.js"
    ]
    assert len(scripts) == 1 and re.search(r"\bdefer\b", scripts[0]), f"{page}: load one deferred reveal script"
    assert re.search(r"\sdata-reveal(?:[\s=>])", html), f"{page}: missing reveal targets"

    for href in re.findall(r'href="([^"]*#[^"]+)"', html):
        path, fragment = href.split("#", 1)
        target = local_target(page, href) if path else page
        if target in page_ids:
            assert unquote(fragment) in page_ids[target], f"{page}: {href} fragment missing on {target}"

    footer = re.search(r"<footer\b[^>]*>(.*?)</footer>", html, re.S)
    assert footer, f"{page}: missing footer"
    footer_targets = {local_target(page, href) for href in re.findall(r'href="([^"]+)"', footer.group(1))}
    expected = {other for other in pages if other != page}
    assert expected <= footer_targets, f"{page}: footer misses {expected - footer_targets}"

    blocks = re.findall(r"<style\b[^>]*>(.*?)</style>", html, re.S)
    if blocks:
        inline_css[f"{page}#inline"] = "\n".join(blocks)
        css_files.add(f"{page}#inline")

for css_path in sorted(css_files):
    css = inline_css.get(css_path)
    if css is None:
        css = read(css_path)
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    if css_path != "assets/site.css":
        assert not re.search(r"backdrop-filter\s*:\s*(?!none\b)\S", css), f"{css_path}: blur belongs to the shared header"
    for value in re.findall(r"font-size\s*:\s*([^;}]+)", css):
        for size in re.findall(r"(\d+(?:\.\d+)?)px", value):
            assert float(size) >= 14, f"{css_path}: font-size below 14px ({value.strip()})"

theme = read("assets/theme.css")
for role in ("card", "feature", "control"):
    radius = re.search(rf"--site-radius-{role}:\s*(\d+)px", theme)
    assert radius and 8 <= int(radius.group(1)) <= 32, f"theme: missing moderate {role} radius"
assert "opacity: 0" not in read("assets/editorial.css"), "shared reveal must keep content visible"

print("PASS: shared styles, local icons, anchors, 14px type floor, rounded tokens, reveal and footer matrix")
