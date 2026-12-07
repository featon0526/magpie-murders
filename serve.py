import http.server, socketserver, functools, os, sys, webbrowser, threading

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4193


class Handler(http.server.SimpleHTTPRequestHandler):
    def guess_type(self, path):
        if path.endswith(".js") or path.endswith(".mjs"):
            return "text/javascript"
        if path.endswith(".json"):
            return "application/json"
        return super().guess_type(path)

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    url = "http://127.0.0.1:%d/index.html" % PORT
    print("喜鹊谋杀案 ->", url, flush=True)
    if os.environ.get("NO_OPEN") != "1":
        threading.Timer(0.7, lambda: webbrowser.open(url)).start()
    with socketserver.TCPServer(("127.0.0.1", PORT), functools.partial(Handler, directory=ROOT)) as s:
        s.serve_forever()
