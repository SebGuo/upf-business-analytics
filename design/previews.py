"""Refresh portfolio screenshots using Playwright and local HTML files."""

import os
from playwright.sync_api import sync_playwright
from build_portfolio import dirs, ROOT


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        page = browser.new_page(viewport={"width": 1400, "height": 840}, offline=True)
        page.goto((ROOT / "index.html").as_uri())
        page.evaluate("document.fonts.ready")
        assert page.locator(".entry").count() == len(dirs)
        page.screenshot(path=str(ROOT / "preview.png"), full_page=True)
        page.set_viewport_size({"width": 1360, "height": 1840})
        for case, folder in dirs.items():
            path = folder / ("docs/index.html" if case == "04" else "index.html")
            page.goto(path.as_uri())
            page.evaluate("document.fonts.ready")
            assert page.locator("#view .card").count() == 4
            height = int(page.locator("section").first.bounding_box()["y"]) - 4
            assert 0 < height < 1840
            page.screenshot(
                path=str(folder / "preview.png"),
                clip={"x": 0, "y": 0, "width": 1360, "height": height},
            )
        browser.close()


if __name__ == "__main__":
    main()
