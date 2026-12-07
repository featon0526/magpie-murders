"""Deterministic frame capture for the magpie page.

usage: python shot.py 2.0 6.5 12   -> frames/t02.0.png ...
       python shot.py --full 36     -> also prints a final health report
"""
import sys, os, json
from playwright.sync_api import sync_playwright

CHROME = r"C:\Users\feato\AppData\Local\ms-playwright\chromium-1169\chrome-win\chrome.exe"
URL = "http://127.0.0.1:4193/"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frames")
os.makedirs(OUT, exist_ok=True)

times = [float(a) for a in sys.argv[1:]] or [2.0]

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME, args=[
        "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
        "--ignore-gpu-blocklist", "--no-sandbox", "--disable-lcd-text"])
    pg = b.new_page(viewport={"width": 1440, "height": 810}, device_scale_factor=1)
    errs, logs = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: logs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.goto(URL, wait_until="load")
    pg.wait_for_function("() => window.__papercraft && window.__papercraft.pieces > 0 && window.__papercraft.time > 0.2", timeout=120000)
    info = pg.evaluate("""() => {
        const p = window.__papercraft;
        return { pieces: p.pieces, time: +p.time.toFixed(2) };
    }""")
    print("READY", json.dumps(info))
    for t in times:
        pg.evaluate("() => window.__papercraft.restart()")
        pg.evaluate(f"() => window.__papercraft.step({t})")
        pg.wait_for_timeout(700)   # let the CSS caption/title transitions settle
        path = os.path.join(OUT, f"t{t:05.2f}.png")
        pg.screenshot(path=path)
        print("shot", path)
    if errs:
        print("PAGE ERRORS:", json.dumps(errs[:8], ensure_ascii=False))
    else:
        print("PAGE ERRORS: none")
    for l in logs[:12]:
        print("  log:", l)
    b.close()
