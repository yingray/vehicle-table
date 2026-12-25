"""Serve the site folder on localhost for the tailnet proxy."""
import functools, http.server, sys
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.webp':'image/webp'}
    def end_headers(self): self.send_header('Cache-Control','no-cache'); super().end_headers()
    def list_directory(self,path): self.send_error(404)
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1])),functools.partial(H,directory=sys.argv[2])).serve_forever()
