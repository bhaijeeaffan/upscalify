import os
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class WebsiteHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/":
            self.send_response(HTTPStatus.FOUND)
            self.send_header("Location", "/home.html")
            self.end_headers()
            return

        super().do_GET()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8080"))
    server = ThreadingHTTPServer(("0.0.0.0", port), WebsiteHandler)
    print(f"Website running at http://localhost:{port}")
    print(f"On your local network, open http://<this-computer-ip>:{port}")
    print("Press Ctrl+C to stop.")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping website server.")
        server.server_close()
