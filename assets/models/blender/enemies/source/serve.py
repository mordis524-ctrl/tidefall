import http.server,os,sys
R='/home/claude/tidefall';W='/home/claude/work'
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=p.split('?')[0]
        for a,b in(('/three/',W+'/node_modules/three/'),('/out/',W+'/out/'),('/kit/','/home/claude/kit/')):
            if p.startswith(a): return b+p[len(a):]
        return W+p if p=='/blender-creature-test.html' else R+p
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store');super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
