#!/usr/bin/env python3
"""
Local preview & no-code save server for Dr. Vinh Thinh Le's academic website.
Usage:
    python scripts/serve.py [port]
Opens the site on http://127.0.0.1:8080 and enables direct JSON saving from admin.html.
"""
import http.server
import json
import os
import socketserver
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
ALLOWED_FILES = {"profile.json", "publications.json", "projects.json", "teaching.json"}


class AcademicSiteHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        if self.path == "/api/health":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"ok": true}')
            return
        super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/save/"):
            fname = self.path.split("/api/save/", 1)[1].strip("/")
            if fname not in ALLOWED_FILES:
                self.send_error(403, "File not allowed")
                return
            length = int(self.headers.get("Content-Length", 0))
            raw = self.rfile.read(length)
            try:
                parsed = json.loads(raw.decode("utf-8"))
            except Exception as exc:
                self.send_error(400, f"Invalid JSON: {exc}")
                return
            target = DATA_DIR / fname
            target.write_text(json.dumps(parsed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"saved": fname}).encode("utf-8"))
            print(f"[Saved] data/{fname}")
            return
        self.send_error(404)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", port), AcademicSiteHandler) as httpd:
        print(f"Academic site running at: http://127.0.0.1:{port}/")
        print(f"Content Manager (Editor): http://127.0.0.1:{port}/admin.html")
        print("Press Ctrl+C to stop.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")


if __name__ == "__main__":
    main()
