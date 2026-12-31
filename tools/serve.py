"""Serve the packaged viewer locally or on a trusted LAN."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPSServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PreviewHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT / "dist", **kwargs)

    def send_response(self, code, message=None):
        super().send_response(code, message)
        self.send_header("Cache-Control", "no-cache")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("port", type=int)
    parser.add_argument("--lan", required=True, metavar="IP")
    args = parser.parse_args()
    cert = ROOT / ".cache/https/lan"
    with ThreadingHTTPSServer((args.lan, args.port), PreviewHandler,
                              certfile=cert.with_suffix(".crt"), keyfile=cert.with_suffix(".key")) as server:
        server.serve_forever()
