import http.server, urllib.request, urllib.error, base64, json, os, time
from collections import defaultdict

KEYS = json.load(open("keys.json")) if os.path.exists("keys.json") else {}
PLANTNET_KEY = os.environ.get("PLANTNET_KEY") or KEYS.get("PLANTNET_KEY", "")
KINDWISE_KEY = os.environ.get("KINDWISE_KEY") or KEYS.get("KINDWISE_KEY", "")
PORT = int(os.environ.get("PORT", 8000))
LIMIT, WINDOW, MAX_BODY = 40, 3600, 8_000_000
hits = defaultdict(list)

def allowed(ip):
    now = time.time()
    hits[ip] = [t for t in hits[ip] if now - t < WINDOW]
    if len(hits[ip]) >= LIMIT:
        return False
    hits[ip].append(now)
    return True

class H(http.server.SimpleHTTPRequestHandler):
    def _reply(self, code, data):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        p = self.path.split("?")[0].lower()
        if p.endswith(".py") or p.endswith("keys.json") or "/." in p:
            self.send_error(404); return
        super().do_GET()

    def do_POST(self):
        ip = self.headers.get("X-Forwarded-For", self.client_address[0]).split(",")[0].strip()
        if not allowed(ip):
            self._reply(429, b'{"message":"Too many requests, try again later"}'); return
        n = int(self.headers.get("Content-Length", 0))
        if n > MAX_BODY:
            self._reply(413, b'{"message":"Image too large"}'); return
        body = self.rfile.read(n)
        try:
            if self.path == "/plantnet":
                req = urllib.request.Request(
                    f"https://my-api.plantnet.org/v2/identify/all?api-key={PLANTNET_KEY}&lang=en",
                    data=body, headers={"Content-Type": self.headers["Content-Type"]}, method="POST")
            elif self.path == "/mushroom":
                payload = json.dumps({"images": [base64.b64encode(body).decode()]}).encode()
                req = urllib.request.Request(
                    "https://mushroom.kindwise.com/api/v1/identification?details=common_names,url,description",
                    data=payload, headers={"Content-Type": "application/json", "Api-Key": KINDWISE_KEY}, method="POST")
            else:
                self.send_error(404); return
            with urllib.request.urlopen(req, timeout=60) as r:
                code, data = r.status, r.read()
        except urllib.error.HTTPError as e:
            code, data = e.code, e.read()
        except Exception as e:
            code, data = 502, json.dumps({"message": str(e)}).encode()
        self._reply(code, data)

http.server.ThreadingHTTPServer(("", PORT), H).serve_forever()