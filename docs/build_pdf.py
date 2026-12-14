import os
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = Path(r"c:\Users\pv34nju\Documents\Ruben\avenir-cryptographie")
HTML_PATH = BASE / "docs" / "documentation-source.html"
PDF_PATH = BASE / "docs" / "TP02_Certificats_Avenir_Cryptographie_Arthur_Ruben.pdf"
PUBLIC_PDF = BASE / "public" / "TP02_Certificats_Avenir_Cryptographie_Arthur_Ruben.pdf"
PREVIEW_DIR = BASE / "docs" / "preview"
PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

def build_pdf():
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="chrome")
        except Exception:
            browser = p.chromium.launch(channel="msedge")
        page = browser.new_page()
        page.goto(HTML_PATH.as_uri(), wait_until="networkidle")
        page.emulate_media(media="print")
        page.pdf(
            path=str(PDF_PATH),
            format="A4",
            print_background=True,
            display_header_footer=False,
            prefer_css_page_size=True,
        )
        # Copy PDF to public/ so the presentation website can also offer a direct download button!
        PUBLIC_PDF.write_bytes(PDF_PATH.read_bytes())
        browser.close()
    print(f"PDF generated: {PDF_PATH} ({PDF_PATH.stat().st_size} bytes)")

if __name__ == "__main__":
    build_pdf()
