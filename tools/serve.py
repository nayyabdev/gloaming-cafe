"""Local preview of site/, sent with the same security headers as the live host."""
import json, os, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
HEADERS = json.load(open(os.path.join(root, 'vercel.json'), encoding='utf-8'))['headers'][0]['headers']
class H(SimpleHTTPRequestHandler):
    def end_headers(self):
        for h in HEADERS:
            if h['key'] != 'Strict-Transport-Security': self.send_header(h['key'], h['value'])
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
ThreadingHTTPServer.request_queue_size = 128
port = int(sys.argv[1]) if len(sys.argv) > 1 else 5176
ThreadingHTTPServer(('127.0.0.1', port), partial(H, directory=os.path.join(root, 'site'))).serve_forever()
