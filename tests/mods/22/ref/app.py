"""One application for the comparison with the real Flask."""
from flask import (Flask, abort, flash, get_flashed_messages, jsonify, make_response, redirect,
                   render_template, render_template_string, request, send_from_directory, session, url_for)
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename
from markupsafe import Markup, escape

app = Flask(__name__)
app.secret_key = "harbour"
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["MAX_CONTENT_LENGTH"] = 200


@app.get("/")
def home():
    session["user"] = "mary"
    session["n"] = 3
    return "ok"


@app.get("/me")
def me():
    return {"user": session.get("user"), "b": [1, None, True, 1.5]}


@app.get("/out")
def out():
    session.clear()
    return redirect(url_for("me"))


@app.get("/x/<int:n>")
def x(n):
    return jsonify(n=n, z="ä<")


@app.get("/p/<path:rest>")
def p(rest):
    return escape(rest) + " " + Markup("<b>") + "<i>"


@app.get("/form")
def form():
    return request.args["q"]


@app.post("/form")
def form2():
    return f"{request.form.get('a')} {request.form.getlist('b')} {request.form.get('n', 7, type=int)}"


@app.post("/json")
def js():
    d = request.get_json()
    return {"got": d}, 201, {"X-A": "1"}


@app.route("/two/", methods=["GET", "POST"])
def two():
    return redirect(url_for("x", n=3, a="b c"))


@app.get("/t")
def t():
    flash("hello <you>")
    return render_template("page.html", rows=[{"name": "a<b", "n": 1.5}, {"name": "O'Neil & \"co\"", "n": 2}], html="<b>x</b>", none=None, items=["x", "y"])


@app.get("/s")
def s():
    return render_template_string("{{ q }}|{{ q|safe }}|{{ 7*7 }}|{{ missing }}|{{ q|length }}|{{ [1,2]|join('-') }}|{{ {'a': '<'}|tojson }}", q=request.args.get("q", "<i>"))


@app.get("/boom")
def boom():
    return 1 / 0


@app.get("/none")
def none():
    pass


@app.get("/no/<int:code>")
def no(code):
    abort(code)


@app.get("/why")
def why():
    abort(403, "Not <yours>")


@app.get("/cookie")
def cookie():
    r = make_response("c")
    r.set_cookie("theme", "dark blue", max_age=60, secure=True, httponly=True, samesite="Strict")
    r.delete_cookie("old")
    r.headers["X-Frame-Options"] = "DENY"
    return r


@app.get("/file/<path:name>")
def file(name):
    return send_from_directory("templates", name)


@app.get("/err")
def err():
    raise LookupError("nothing")


@app.errorhandler(LookupError)
def lookup(e):
    return f"looked: {e}", 418


@app.errorhandler(410)
def gone(e):
    return {"error": e.name, "code": e.code}, e.code


@app.after_request
def add(r):
    r.headers.setdefault("X-Content-Type-Options", "nosniff")
    return r


def misc():
    h = generate_password_hash("pw", method="pbkdf2:sha256:1000")
    return [h.split("$")[0], check_password_hash(h, "pw"), check_password_hash(h, "px"),
            check_password_hash("scrypt:32768:8:1$abcdefgh$" + "0" * 128, "pw"),
            [secure_filename(n) for n in ("../../etc/passwd", "My cv.pdf", "ä ö.txt", ".ssh", "a/b\\c")]]
