# Run *only* in the temporary CLI local stack. No project links, secrets or production paths.
import base64,json,os,subprocess,urllib.parse,urllib.request,urllib.error,pathlib
ROOT=pathlib.Path(__file__).resolve().parent
out=json.loads(subprocess.check_output(['supabase','status','-o','json'],stderr=subprocess.DEVNULL))
api=(out.get('API_URL') or out.get('api_url') or '').rstrip('/')
db=out.get('DB_URL') or out.get('db_url')
assert urllib.parse.urlparse(api).hostname in ('127.0.0.1','localhost') and urllib.parse.urlparse(db).hostname in ('127.0.0.1','localhost'), 'Not a disposable local stack'
anon=out.get('ANON_KEY') or out.get('PUBLISHABLE_KEY');service=out.get('SERVICE_ROLE_KEY') or out.get('SECRET_KEY')
assert anon and service
def req(path,method='GET',token=None,body=None,headers=None,key=None):
    h={'apikey':key or anon,'Authorization':'Bearer '+(token or anon)}
    if isinstance(body,(dict,list)):body=json.dumps(body).encode();h['Content-Type']='application/json'
    h.update(headers or {})
    q=urllib.request.Request(api+path,method=method,data=body,headers=h)
    try:
        with urllib.request.urlopen(q,timeout=25) as r:return r.status,r.read()
    except urllib.error.HTTPError as e:return e.code,e.read()
def ok(result,label):
    if result[0] not in range(200,300):raise AssertionError(label+' rejected status '+str(result[0]))
    return result[1]
def denied(result,label):
    if result[0] in range(200,300):raise AssertionError(label+' unexpectedly allowed')
def sql(query):
    return subprocess.check_output(['psql',db,'-XAt','-v','ON_ERROR_STOP=1','-c',query],stderr=subprocess.PIPE,text=True).strip()
def sqlfile(path):subprocess.run(['psql',db,'-X','-v','ON_ERROR_STOP=1','-f',str(ROOT/path)],check=True,stdout=subprocess.DEVNULL)
def user(email):
    password='Fictional-disposable-only!42'
    res=json.loads(ok(req('/auth/v1/admin/users','POST',service,{'email':email,'password':password,'email_confirm':True},key=service),'fixture user'))
    token=json.loads(ok(req('/auth/v1/token?grant_type=password','POST',None,{'email':email,'password':password}),'fixture signin'))['access_token']
    return res['id'],token
a,ta=user('a-storage-704@example.invalid');b,tb=user('b-storage-704@example.invalid')
for name in ('stream-bandit-images','fixture-other'):
    ok(req('/storage/v1/bucket','POST',service,{'id':name,'name':name,'public':name=='stream-bandit-images','file_size_limit':52428800,'allowed_mime_types':['image/png']},key=service),'fixture bucket')
sqlfile('fixture-storage-legacy-schema.sql')
png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAYoz4AIAAAAASUVORK5CYII=')
# Tiny distinct bytes in a fictional payload: local Storage does not decode PNGs.
other=png+b'fixture-second'
bucket='stream-bandit-images'
def path(name,bucket=bucket):return '/storage/v1/object/'+bucket+'/'+urllib.parse.quote(name,safe='/')
def upload(name,token,body=png,upsert=False,bucket=bucket,key=None):return req(path(name,bucket),'POST',token,body,{'Content-Type':'image/png','x-upsert':str(upsert).lower()},key)
def update(name,token,body=other,bucket=bucket):return req(path(name,bucket),'PUT',token,body,{'Content-Type':'image/png'})
def remove(name,token,bucket=bucket):return req('/storage/v1/object/'+bucket,'DELETE',token,{'prefixes':[name]})
def public(name):return req('/storage/v1/object/public/'+bucket+'/'+urllib.parse.quote(name,safe='/'))
def owner(name,bucket=bucket):
    assert name.replace('/','').replace('-','').replace('.','').replace('_','').isalnum()
    return sql("select coalesce(owner_id,'NULL') from storage.objects where bucket_id='"+bucket+"' and name='"+name+"'")
def present(name,bucket=bucket):return owner(name,bucket)!=''
# Existing legacy baseline, demonstrate genuine API access defect only in disposable fixture.
old='storage-prep/poster/'+a+'/fixture-baseline.png'
ok(upload(old,ta),'baseline upload');assert owner(old)==a
ok(update(old,tb),'legacy foreign update');assert ok(public(old),'baseline public delivery')==other
ok(remove(old,tb),'legacy foreign removal');assert not present(old)
print('PASS local Storage API reproduces legacy foreign update/delete on fictional object')
# Exact three-policy candidate and independent no-permission widening.
sqlfile('held-legacy-image-owner-fence-local.sql')
own='storage-prep/poster/'+a+'/fixture-own.png'
ok(upload(own,ta),'own upload');assert owner(own)==a
ok(upload(own,ta,other,True),'own upsert');assert owner(own)==a
assert ok(public(own),'public delivery unchanged')==other
denied(update(own,tb),'foreign PUT');denied(upload(own,tb,png,True),'foreign upsert');remove(own,tb);assert present(own) and owner(own)==a and ok(public(own),'foreign denied no byte change')==other
assert json.loads(ok(req('/storage/v1/object/list/'+bucket,'POST',tb,{'prefix':'storage-prep/poster/'+a,'limit':100,'offset':0}),'legacy list preserved'))
# V7 Library admin can target another folder yet ownership follows its own bearer.
library='posters/'+b+'/fixture-uploader.png'
ok(upload(library,ta),'selected owner path upload');assert owner(library)==a
mux='mux-posters/'+a+'/fixture-mux.png';ok(upload(mux,ta),'Mux poster');assert owner(mux)==a
builder='builder/poster/users/'+a+'/fixture-builder.png';ok(upload(builder,ta),'Builder upload');assert owner(builder)==a
shared='builder/logo/fixture-platform.png';ok(upload(shared,ta),'Builder platform path');assert owner(shared)==a
null='builder/logo/fixture-unassigned.png';ok(upload(null,service,key=service),'local service creation');assert owner(null)=='NULL'
denied(update(null,ta),'null-owner update');remove(null,ta);assert present(null)
ok(upload('fixture-own.png',tb,bucket='fixture-other'),'unrelated bucket upload');ok(update('fixture-own.png',tb,bucket='fixture-other'),'unrelated owner update');assert owner('fixture-own.png','fixture-other')==b
ok(remove(builder,ta),'own Builder removal');assert not present(builder)
ok(remove(own,ta),'own removal');assert not present(own)
print('PASS exact owner fence upload/upsert/update/delete/list/public read, V7 path shapes, legacy null and unrelated bucket')
sqlfile('held-legacy-image-owner-fence-rollback-local.sql')
ok(update(library,tb),'local rollback foreign update');assert ok(public(library),'rollback public delivery')==other
ok(remove(library,tb),'local rollback foreign delete');assert not present(library)
print('PASS exact local policy rollback, legacy behavior restored, no hosted changes')
