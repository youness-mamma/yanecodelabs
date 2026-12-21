"""Explicit local operator utility. Passwords are never passed in command arguments."""
import sys
import getpass
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
from backend.main import db,password_hash
if len(sys.argv)!=2:raise SystemExit('Usage : python tools/set_password.py IDENTIFIANT')
password=getpass.getpass('Nouveau mot de passe (8 caractères minimum) : ')
if len(password)<8:raise SystemExit('Mot de passe trop court.')
if password!=getpass.getpass('Confirmez : '):raise SystemExit('Les saisies diffèrent.')
with db() as c:
    u=c.execute('SELECT id FROM users WHERE login=?',(sys.argv[1],)).fetchone()
    if not u:raise SystemExit('Compte introuvable.')
    c.execute('UPDATE users SET password=? WHERE id=?',(password_hash(password),u['id']))
    c.execute('DELETE FROM auth WHERE user_id=?',(u['id'],))
print('Mot de passe modifié ; les sessions de connexion de ce compte ont été révoquées.')
