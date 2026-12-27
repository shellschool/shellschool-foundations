// A small copy of the web library Flask, written in Python, for the simulated Python of the kit "python". Only what the lab about broken access control needs: Flask (route, get, post, put, patch, delete, before_request, errorhandler, logger), request, session, g, abort, jsonify.
export const FLASK = String.raw`
import json as _json
_REASON = {400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 409: "Conflict", 410: "Gone", 415: "Unsupported Media Type", 422: "Unprocessable Entity", 429: "Too Many Requests", 500: "Internal Server Error"}

class HTTPException(Exception):
    def __init__(self, code, description=None):
        super().__init__(f"{code} {_REASON.get(code, '')}")
        self.code = code
        self.description = description or _REASON.get(code, "Error")

def abort(code, description=None):
    raise HTTPException(code, description)

class _Args(dict):
    def getlist(self, key):
        return [self[key]] if key in self else []

class _Headers(dict):
    def get(self, key, default=None):
        return dict.get(self, key.lower(), default)
    def __getitem__(self, key):
        return dict.__getitem__(self, key.lower())
    def __contains__(self, key):
        return dict.__contains__(self, key.lower())

class _Request:
    def _load(self, q):
        self.method = q["method"]
        self.path = q["path"]
        self.remote_addr = q["ip"]
        self.args = _Args(q["args"])
        self.headers = _Headers(q["headers"])
        self.data = q["body"]
        self.form = _Args(q["form"])
        self.view_args = {}
        self.endpoint = None
        self.is_json = "json" in q["headers"].get("content-type", "")
    def get_json(self, force=False, silent=False):
        if not (self.is_json or force):
            if silent:
                return None
            abort(415, "Did not attempt to load JSON data because the request Content-Type was not 'application/json'.")
        try:
            return _json.loads(self.data)
        except ValueError:
            if silent:
                return None
            abort(400, "The browser (or proxy) sent a request that this server could not understand.")
    @property
    def json(self):
        return self.get_json()

class _G:
    def get(self, name, default=None):
        return self.__dict__.get(name, default)
    def __contains__(self, name):
        return name in self.__dict__

class Response:
    def __init__(self, response="", status=200, mimetype="text/html"):
        self.body = response
        self.status_code = status
        self.mimetype = mimetype

def jsonify(*args, **kwargs):
    value = kwargs if kwargs else (args[0] if len(args) == 1 else list(args))
    return Response(_json.dumps(value, indent=2, sort_keys=True) + "\n", 200, "application/json")

request = _Request()
session = {}
g = _G()

class _Logger:
    def _write(self, level, text, args):
        print(f"{level} {text % args if args else text}")
    def info(self, text, *args): self._write("INFO", text, args)
    def warning(self, text, *args): self._write("WARNING", text, args)
    def error(self, text, *args): self._write("ERROR", text, args)

def _parts(rule):
    return rule.strip("/").split("/") if rule != "/" else []

class Flask:
    def __init__(self, name, **options):
        self.name = name
        self.rules = []
        self.before = []
        self.handlers = {}
        self.config = {}
        self.logger = _Logger()
        self.secret_key = None
    def add_url_rule(self, rule, endpoint=None, view_func=None, methods=None):
        name = endpoint or view_func.__name__
        for other in self.rules:
            if other[3] == name and other[2] is not view_func:
                raise AssertionError(f"View function mapping is overwriting an existing endpoint function: {name}")
        self.rules.append((rule, [m.upper() for m in (methods or ["GET"])], view_func, name))
    def route(self, rule, **options):
        def decorator(f):
            self.add_url_rule(rule, options.get("endpoint"), f, options.get("methods"))
            return f
        return decorator
    def get(self, rule): return self.route(rule, methods=["GET"])
    def post(self, rule): return self.route(rule, methods=["POST"])
    def put(self, rule): return self.route(rule, methods=["PUT"])
    def patch(self, rule): return self.route(rule, methods=["PATCH"])
    def delete(self, rule): return self.route(rule, methods=["DELETE"])
    def before_request(self, f):
        self.before.append(f)
        return f
    def errorhandler(self, code):
        def decorator(f):
            self.handlers[code] = f
            return f
        return decorator
    def run(self, *args, **kwargs): pass
    def _match(self, rule, path):
        a, b, found = _parts(rule), _parts(path), {}
        if len(a) != len(b) or (path != "/" and path.endswith("/")):
            return None
        for x, y in zip(a, b):
            if x.startswith("<") and x.endswith(">"):
                kind, _, name = x[1:-1].rpartition(":")
                if kind == "int":
                    if not (y.isdigit() and y.isascii()):
                        return None
                    y = int(y)
                elif not y:
                    return None
                found[name] = y
            elif x != y:
                return None
        return found
    def _answer(self, value):
        status = 200
        if isinstance(value, tuple):
            value, status = value[0], value[1]
        if value is None:
            raise TypeError("The view function did not return a valid response. The function either returned None or ended without a return statement.")
        if isinstance(value, (dict, list)):
            value = jsonify(value)
        if isinstance(value, Response):
            return [status if status != 200 else value.status_code, value.mimetype, value.body]
        return [status, "text/html", str(value)]
    def _serve(self, text):
        q = _json.loads(text)
        request._load(q)
        session.clear()
        session.update(q["session"])
        g.__dict__.clear()
        view, methods = None, []
        for rule, allowed, f, name in self.rules:
            found = self._match(rule, request.path)
            if found is None:
                continue
            methods += allowed
            if request.method in allowed or (request.method == "HEAD" and "GET" in allowed):
                view, request.view_args, request.endpoint = f, found, name
                break
        try:
            for f in self.before:
                early = f()
                if early is not None:
                    return _json.dumps(self._answer(early))
            if view is None:
                abort(405 if methods else 404)
            return _json.dumps(self._answer(view(**request.view_args)))
        except HTTPException as e:
            if e.code in self.handlers:
                return _json.dumps(self._answer(self.handlers[e.code](e)))
            return _json.dumps([e.code, "application/json", _json.dumps({"error": e.description}) + "\n"])
`;
