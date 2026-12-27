"""Prints the answers of the application above, one JSON line per request. The same file runs in both Pythons."""
import json, logging, re
from app import app, misc

logging.disable(logging.CRITICAL)
C = app.test_client()
CASES = [("GET", "/", {}), ("GET", "/me", {}), ("GET", "/t", {}), ("GET", "/me", {}), ("GET", "/out", {}), ("GET", "/me", {}), ("GET", "/x/7", {}), ("GET", "/x/a", {}), ("HEAD", "/x/3", {}), ("POST", "/x/3", {}), ("GET", "/p/a/b%3Cc", {}), ("GET", "/form", {}), ("GET", "/form?q=1", {}),
         ("POST", "/form", {"data": {"a": "ü&=", "b": ["1", "2"], "n": "x"}}), ("POST", "/form", {"data": {"a": "x" * 300}}), ("POST", "/json", {"json": {"a": [1]}}), ("POST", "/json", {"data": "{", "content_type": "application/json"}), ("POST", "/json", {"data": "a=1"}), ("GET", "/two", {}), ("GET", "/two/", {}), ("DELETE", "/two/", {}), ("OPTIONS", "/two/", {}),
         ("GET", "/s", {}), ("GET", "/s?q=%7B%7B+7*7+%7D%7D%3Cb%3E", {}), ("GET", "/boom", {}), ("GET", "/none", {}), *[("GET", f"/no/{c}", {}) for c in (400, 401, 403, 404, 409, 410, 415, 422, 429, 503)], ("GET", "/why", {}), ("GET", "/cookie", {}), ("GET", "/file/base.html", {}), ("GET", "/file/../app.py", {}), ("GET", "/file/%2e%2e/app.py", {}), ("GET", "/err", {}), ("GET", "/static/x", {}), ("GET", "/nothing", {})]
for m, p, k in CASES:
    r = C.open(p, method=m, **k)
    H = sorted((a, re.sub(r"(session=[\w-]+)\.\S+;", r"\1;", re.sub(r"Expires=\w{3}, \d\d \w{3} (?!1970)\d{4} [\d:]+ GMT", "Expires=X", v))) for a, v in r.headers.items() if a not in ("Content-Length", "ETag", "Last-Modified", "Date"))
    H = [(a, ", ".join(sorted(v.split(", "))) if a == "Allow" else v) for a, v in H if a != "Accept-Ranges"]
    print(json.dumps([m, p, r.status, H, r.get_data(as_text=True)], ensure_ascii=False))
print(json.dumps(misc(), ensure_ascii=False))
