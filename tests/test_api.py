import math
import pytest
from fastapi.testclient import TestClient
from backend import main as m

@pytest.fixture
def clients(tmp_path,monkeypatch):
    monkeypatch.setattr(m,'DB',tmp_path/'test.sqlite3')
    m.login_attempts.clear() if hasattr(m,'login_attempts') else None
    m.ai_limiter.clear()
    with TestClient(m.app) as admin, TestClient(m.app) as student, TestClient(m.app) as other:
        for c,login,pw in [(admin,'adminensas','admin@26'),(student,'student001','stud99@'),(other,'student002','stud99@')]:
            assert c.post('/api/auth/login',json={'login':login,'password':pw}).status_code==200
        yield admin,student,other

def new_session(c):
    code='CP1-MP-03'
    assert c.post(f'/api/tps/{code}/quiz/pre',json={'answers':[0,0,0]}).status_code==200
    r=c.post('/api/sessions',json={'tp':code,'date':'2026-10-21','heure':'09:00'})
    assert r.status_code==200,r.text
    return r.json()

def test_roles_and_no_tp_authoring(clients):
    admin,s,o=clients
    for route in ['/students','/groups','/analytics','/assignments','/export']:
        assert s.get('/api'+route).status_code==403
        assert admin.get('/api'+route).status_code==200
    assert admin.post('/api/tps',json={'titre':'Forbidden authoring'}).status_code in (404,405)
    assert s.post('/api/ai',json={'tp':'CP1-MP-03','mode':'correction'}).status_code==403
    s.post('/api/auth/logout')
    assert s.get('/api/me').status_code==401

def test_assignment_and_prerequisites(clients):
    admin,s,o=clients
    body={'tp':'CP1-MP-03','date':'2026-10-21','heure':'09:00'}
    assert s.post('/api/sessions',json=body).status_code==409
    assert s.get('/api/tps/CP1-MP-03/quiz/post').status_code==409
    assert s.get('/api/tps/CP2-M2-01/quiz/pre').status_code==403
    cat=s.get('/api/catalogue').json()
    assert all(t['niveau']=='CP1' and 'pre' not in t for t in cat)
    qs=s.get('/api/tps/CP1-MP-03/quiz/pre').json()
    assert all('correct' not in q and 'explanation' not in q for q in qs)
    me=s.get('/api/me').json()
    for a in admin.get('/api/assignments').json():
        if a['tp']==body['tp'] and a['group_id']==me['group_id']:
            assert admin.delete('/api/assignments/'+str(a['id'])).status_code==200
    assert not any(t['code']==body['tp'] for t in s.get('/api/catalogue').json())
    assert admin.post('/api/assignments',json={'tp':body['tp'],'student_id':me['id']}).status_code==200
    assert any(t['code']==body['tp'] for t in s.get('/api/catalogue').json())

def test_ownership_scoring_correction_and_persistence(clients):
    admin,s,o=clients
    session=new_session(s);sid=session['id']
    assert o.get('/api/sessions/'+sid).status_code==404
    rows=[{'L':L,'th0':10,'m':100,'T':2*math.pi*math.sqrt(L/session['params']['g']),'t10':20*math.pi*math.sqrt(L/session['params']['g'])} for L in [.25,.3,.45,.6,.8,1]]
    draft={'rows':rows,'params':{'g':100},'scoreAuto':20,'status':'corrige','result':session['params']['g'],'conclusion':'Une conclusion scientifique assez longue pour être enregistrée et évaluée avec les mesures.','answers':{'q1':'Une réponse détaillée comportant suffisamment de caractères.','q2':'Une réponse détaillée comportant suffisamment de caractères.','q3':'Une réponse détaillée comportant suffisamment de caractères.'},'stepsDone':[True]*10,'timeSpent':500}
    r=s.put('/api/sessions/'+sid,json=draft);assert r.status_code==200,r.text
    assert r.json()['params']==session['params'] and r.json()['status']=='en_cours' and 'scoreAuto' not in r.json()
    assert 'value' not in s.get('/api/sessions/'+sid+'/analysis').json()['expected']
    r=s.post('/api/sessions/'+sid+'/submit',json=draft);assert r.status_code==200,r.text
    assert r.json()['status']=='rendu' and 0<=r.json()['scoreAuto']<=20
    assert s.put('/api/sessions/'+sid,json=draft).status_code==409
    assert s.post('/api/sessions/'+sid+'/correct',json={'note':20}).status_code==403
    assert admin.post('/api/sessions/'+sid+'/correct',json={'note':21}).status_code==422
    assert admin.post('/api/sessions/'+sid+'/correct',json={'note':17.5,'comment':'Vérifié'}).status_code==200
    assert s.get('/api/sessions/'+sid).json()['noteFinale']==17.5
    assert s.get('/api/tps/CP1-MP-03/quiz/post').status_code==200
    m.initialize()
    assert admin.get('/api/analytics').json()['summary']['mean']==17.5
    assert admin.post('/api/sessions/'+sid+'/reopen').status_code==200
    assert 'noteFinale' not in s.get('/api/sessions/'+sid).json()

def test_rejects_bad_series_and_cross_origin(clients):
    admin,s,o=clients
    sid=new_session(s)['id']
    assert s.post('/api/sessions/'+sid+'/submit',json={'rows':[{}]*5,'result':9.81,'conclusion':'Une conclusion longue et pourtant sans aucune mesure exploitable.'}).status_code==422
    assert s.post('/api/auth/logout',headers={'Origin':'https://untrusted.invalid'}).status_code==403

def test_ai_missing_key(clients,monkeypatch):
    admin,s,o=clients
    monkeypatch.delenv('ANTHROPIC_API_KEY',raising=False)
    assert s.post('/api/ai',json={'tp':'CP1-MP-03','message':'Un indice ?'}).status_code==503

def test_ai_server_request_mock(clients,monkeypatch):
    admin,s,o=clients
    monkeypatch.setenv('ANTHROPIC_API_KEY','test-key-not-real');monkeypatch.setenv('ANTHROPIC_MODEL','test-model')
    calls=[]
    class Client:
        def __init__(self,**kwargs):pass
        async def __aenter__(self):return self
        async def __aexit__(self,*args):pass
        async def post(self,url,headers,json):
            calls.append((url,headers,json))
            return m.httpx.Response(200,json={'content':[{'type':'text','text':'Comparez les unités de la pente.'}]},request=m.httpx.Request('POST',url))
    monkeypatch.setattr(m.httpx,'AsyncClient',Client)
    r=s.post('/api/ai',json={'tp':'CP1-MP-03','message':'Un indice ?'})
    assert r.status_code==200 and 'pente' in r.json()['reply']
    assert calls[0][1]['x-api-key']=='test-key-not-real'
    assert 'correct' not in calls[0][2]['messages'][0]['content']
