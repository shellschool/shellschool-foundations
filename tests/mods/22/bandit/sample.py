"""x"""
import pickle
import random as r
import subprocess as sp
from hashlib import md5
import hashlib
import yaml, os
import requests

PASSWORD = "harbour2019"
x = {"password": "abc"}
a = r.choice([1])  # nosec B311 only a tip
b = r.choice([1])  # nosec B311 # only a tip
c = r.choice([1])  # nosec
d = r.random()  # nosec B324
print(md5(b"x"))
print(hashlib.md5(b"x", usedforsecurity=False))
print(hashlib.new("md5"))
hashlib.sha1(b"d")
pickle.loads(b"")
sp.run(["ls"])
sp.run(["/bin/ls", a])
sp.run(f"ls {a}", shell=True)
sp.Popen("ls " + a, shell=True)
os.system("ls " + a)
os.system("ls")
eval("1")
exec("x=1")
yaml.load("a")
requests.get("x", timeout=5)
requests.get("x", verify=False, timeout=None)
q = "SELECT * FROM t WHERE a = '%s'" % a
q = f"SELECT * FROM t WHERE a = '{a}'"
q.execute("SELECT * FROM t WHERE a = '" + a + "'")
q = "DELETE FROM t WHERE a = {}".format(a)
assert a
for i in x:
    try:
        pass
    except Exception:
        continue
def f(password="abc", token="x"):
    f(password="abc")
    if password == "abc": pass
HOST = "0.0.0.0"
import tempfile
open("/tmp/x")
