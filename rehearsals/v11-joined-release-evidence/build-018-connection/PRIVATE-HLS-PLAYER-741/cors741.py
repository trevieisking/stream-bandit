from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import tempfile,subprocess,ssl,http.server,threading,json,socket,socketserver,select
from urllib.parse import urlsplit
fixture=Path('../../ct131-hls-fixture-20261230').resolve()
O='https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site';CHILD=O+'/v11/connected/private-hls-player-741-sandbox.html';HOST='https://media.example.com'
seen=[]
class Server(http.server.BaseHTTPRequestHandler):
 def do_GET(self):
  u=urlsplit(self.path);seen.append((u.path,self.headers.get('Origin'),self.headers.get('Referer'),self.headers.get('Cookie'),self.headers.get('Authorization')))
  if u.path=='/deny.m3u8':body=(fixture/'master.m3u8').read_bytes();mime='application/vnd.apple.mpegurl';allow=False
  elif u.path=='/allow.m3u8':body=(fixture/'master.m3u8').read_bytes();mime='application/vnd.apple.mpegurl';allow=True
  else:
   rel=u.path.lstrip('/');p=fixture/rel
   if not p.is_file() or not str(p.resolve()).startswith(str(fixture)+'/'):self.send_error(404);return
   body=p.read_bytes();mime='application/vnd.apple.mpegurl' if rel.endswith('.m3u8') else 'video/mp2t';allow=True
  self.send_response(200);self.send_header('Content-Type',mime);self.send_header('Content-Length',str(len(body)));self.send_header('Cache-Control','no-store')
  if allow:self.send_header('Access-Control-Allow-Origin','*')
  self.end_headers();self.wfile.write(body)
 def log_message(self,*x):pass
with tempfile.TemporaryDirectory() as t:
 subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-keyout',t+'/key','-out',t+'/cert','-days','1','-subj','/CN=media.example.com'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Server);ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);ctx.load_cert_chain(t+'/cert',t+'/key');srv.socket=ctx.wrap_socket(srv.socket,server_side=True)
 th=threading.Thread(target=srv.serve_forever,daemon=True);th.start()
 class LocalOnlyProxy(socketserver.StreamRequestHandler):
  def handle(self):
   self.connection.settimeout(20)
   line=self.rfile.readline(8192).decode('ascii','replace').strip();parts=line.split()
   while True:
    header=self.rfile.readline(8192)
    if not header or header in [b'\r\n',b'\n']:break
   if len(parts)!=3 or parts[0]!='CONNECT' or parts[1]!='media.example.com:443':
    self.wfile.write(b'HTTP/1.1 403 Local fixture only\r\nContent-Length: 0\r\n\r\n');return
   with socket.create_connection(('127.0.0.1',srv.server_port),timeout=10) as upstream:
    self.wfile.write(b'HTTP/1.1 200 Connection Established\r\n\r\n');self.wfile.flush()
    self.connection.settimeout(None);upstream.settimeout(None)
    try:
     while True:
      ready,_,_=select.select([self.connection,upstream],[],[],20)
      if not ready:return
      for src in ready:
       data=src.recv(65536)
       if not data:return
       (upstream if src is self.connection else self.connection).sendall(data)
    except OSError:return
 class Proxy(socketserver.ThreadingTCPServer):
  allow_reuse_address=True
  daemon_threads=True
 proxy=Proxy(('127.0.0.1',0),LocalOnlyProxy);threading.Thread(target=proxy.serve_forever,daemon=True).start()

 try:
  with sync_playwright() as p:
   b=p.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage',f'--proxy-server=http://127.0.0.1:{proxy.server_address[1]}'])
   c=b.new_context(ignore_https_errors=True);errs=[];unexpected=[]
   def route(r):
    q=r.request
    if q.url==CHILD:r.fulfill(path='hls741.html',headers=json.loads(Path('hls741-headers.json').read_text()));return
    if q.url in [O+'/allow-parent',O+'/deny-parent']:
     source=HOST+('/allow.m3u8' if q.url.endswith('/allow-parent') else '/deny.m3u8')
     r.fulfill(content_type='text/html',body=f'<iframe id="child" sandbox="allow-scripts" referrerpolicy="no-referrer" src="{CHILD}"></iframe><script>const c=new MessageChannel();const f=document.getElementById("child");c.port1.onmessage=e=>{{if(e.data.type==="request-play")c.port1.postMessage({{type:"start"}})}};c.port1.start();f.onload=()=>f.contentWindow.postMessage({{type:"direct-video-init",url:"{source}"}},"*",[c.port2]);</script>');return
    if q.url.startswith(HOST+'/'):r.continue_();return
    unexpected.append(q.url);r.abort()
   c.route('**/*',route);page=c.new_page();page.on('pageerror',lambda e:errs.append(str(e)))
   page.goto(O+'/allow-parent');fr=page.frame_locator('#child');expect(fr.get_by_role('button',name='Load selected HLS stream')).to_be_enabled();assert not seen
   fr.get_by_role('button',name='Load selected HLS stream').click();expect(fr.get_by_role('combobox',name='Stream quality')).to_be_visible(timeout=15000);fr.get_by_role('combobox',name='Stream quality').select_option(label='180p');v=fr.locator('video');v.evaluate("v=>{v.muted=true;return v.play()}");v.evaluate("v=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('clock stalled')),8000);const check=()=>{if(v.currentTime>2){clearTimeout(t);res(true)}else setTimeout(check,100)};check()})")
   assert any(x[0]=='/allow.m3u8' for x in seen) and any(x[0].endswith('/seg01.ts') for x in seen),seen
   page.goto(O+'/deny-parent');fr=page.frame_locator('#child');expect(fr.get_by_role('button',name='Load selected HLS stream')).to_be_enabled();n=len(seen);fr.get_by_role('button',name='Load selected HLS stream').click();expect(fr.get_by_text('This host or browser did not permit HLS playback here.',exact=False)).to_be_visible(timeout=18000)
   assert seen[n:] and all(x[0]=='/deny.m3u8' for x in seen[n:]),seen[n:];assert all(x[1]=='null' and not any(x[2:]) for x in seen),seen;assert not unexpected and not errs,(unexpected,errs)
   print('PASS genuine localhost HTTPS (mapped fictional host) anonymous CORS: permitted two-quality fixture plays past segment one; missing ACAO blocks manifest and all segments, no credentials/referrer, explicit failure',flush=True)
   b.close()
 finally:print('Local HTTPS request evidence:',seen,flush=True);proxy.shutdown();proxy.server_close();srv.shutdown();srv.server_close()
