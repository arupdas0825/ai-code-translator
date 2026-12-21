"""Serve exactly the Vercel output. Browser tests never spend user credits."""
import json
import shutil
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

config = json.loads(Path("vercel.json").read_text())
root = Path(config["outputDirectory"])
assert config["framework"] is None
assert config["buildCommand"] == "npm run build"
assert (root / "index.html").is_file() and (root / "404.html").is_file()
assert (root / "_next/static").is_dir()

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        for header in config["headers"][0]["headers"]:
            self.send_header(header["key"], header["value"])
        super().end_headers()

    def log_message(self, *args):
        pass


sdk = """
window.puter = {
  auth: { isSignedIn: () => true },
  ai: { chat: async prompt => {
    if (prompt.includes("WAIT_FOR_CANCEL")) return new Promise(() => {});
    if (prompt.includes("Identify the programming")) return {message:{content:"Rust"}};
    if (prompt.includes("meticulous")) return {message:{content:"// comment"}};
    if (prompt.includes("plain English")) return {message:{content:"## Summary"}};
    return {message:{content:"print(123)"}};
  }}
};
"""

with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(root))) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("google-chrome"))
        for width in (375, 1366):
            page = browser.new_page(viewport={"width":width, "height":900})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.route("https://**/*", lambda route: route.abort())
            page.route("https://js.puter.com/**", lambda route: route.fulfill(
                content_type="application/javascript", body=sdk))
            assert page.goto(url).ok
            expect(page.get_by_text("Cloud SDK ready")).to_be_visible()
            button = lambda name: page.get_by_role("button", name=name, exact=True)
            page.get_by_label("Target language").select_option("r")
            button("Compare examples").click()
            assert "fn main" in page.locator("textarea").input_value()
            expect(page.locator("pre")).to_contain_text("average <-")
            assert page.evaluate("""[...document.querySelectorAll('button,select,textarea')]
              .every(el => el.getBoundingClientRect().right <= innerWidth + 1)""")
            button("Translate Code").click()
            expect(page.locator("pre")).to_contain_text("print(123)")
            with page.expect_download() as download:
                page.get_by_title("Download file").click()
            assert download.value.suggested_filename.endswith(".R")
            button("Explain").click()
            button("Explain Code").click()
            expect(page.get_by_text("Summary", exact=True)).to_be_visible()
            button("Comment").click()
            button("Add Comments").click()
            expect(page.locator("pre")).to_contain_text("comment")
            page.locator("textarea").fill("WAIT_FOR_CANCEL")
            button("Add Comments").click()
            button("Stop waiting").click()
            expect(button("Add Comments")).to_be_enabled()
            page.locator("textarea").fill("fn main() {}")
            button("Add Comments").click()
            expect(page.locator("pre")).to_contain_text("comment")
            assert not errors, errors
            page.close()
        browser.close()
    server.shutdown()
