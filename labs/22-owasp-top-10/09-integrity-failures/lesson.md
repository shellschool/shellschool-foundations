# A08: Software or data integrity failures

## What you'll learn
- What can get into your page without a change of your program
- Why a cookie needs a signature, and a role does not belong into it
- Why some file formats can start programs
- How two servers prove to each other who has sent a message

## Two questions
**Integrity** means: nobody has changed it. For everything that comes from outside, a script, a file, a cookie, a message, ask two questions:

1. **Who made this?**
2. **Has somebody changed it on the way?**

A program that uses it without an answer has a **software or data integrity failure**. This is number 8 of the OWASP Top 10, in 2021 and in 2025. It is a neighbour of A03. A03 looks at the whole chain of the parts of a program. A08 looks at the moment in which your program believes something.

| What arrives | What can go wrong | CWE | Check |
|---|---|---|---|
| A script of a foreign server | it changes overnight | CWE-829 | own copy, or SRI |
| A cookie, a hidden field | the visitor rewrites it | CWE-565 | signature, or keep it on the server |
| A file with objects | it starts functions | CWE-502 | JSON in place of pickle |
| A message of another program | anybody can send one | CWE-345 | HMAC or signature |
| A form with extra fields | it changes what it should not | CWE-915 | a list of allowed fields |
| An update | it is not from the vendor | CWE-494 | a signature, before it is installed |

True story: early in 2024, the domain of the old script service polyfill.io was sold. In June, its script began to send some visitors to other sites. More than 100,000 websites loaded it, and not one of them had changed its own program.

## Code from a foreign server
A script has all rights of the page that loads it, wherever it comes from. There are two good ways to live with that.

**Your own copy.** Put the file into your own folder, with its version in the name. Nobody else can change it. This is the simplest way.

**SRI** (Subresource Integrity). The page tells the browser which hash the file must have:
```html
<script src="https://cdn.example/compass-1.4.js"
        integrity="sha384-24ixBlVg2InPxQe68EGL..."
        crossorigin="anonymous"></script>
```
If the hash does not fit, the browser does not run the file, and says so in the console. You calculate the value like this:
```bash
openssl dgst -sha384 -binary compass-1.4.js | openssl base64 -A
```
Compare it with what the author publishes **somewhere else**. A hash from the same server as the file proves nothing: whoever changes the one, changes the other. SRI works only for files that never change, so with a version in the name.

## A cookie without a signature
```python
base64.b64encode(b'{"name": "owen", "role": "crew"}')
```
**Base64 is no protection.** It is another way to write the same bytes, and everybody can read and write it. A cookie comes back from the computer of the visitor. Until you have checked it, it is a claim.

The `session` of Flask is a cookie with a signature. The server calculates it with the `SECRET_KEY`. After any change it does not fit, and Flask throws the cookie away. The visitor can still **read** the content, so no secrets belong into it.

Put only the name, or better a number, into the session. **Facts such as the role are looked up on the server, at every request.** Otherwise somebody stays captain until his cookie expires.

In Express, `express-session` keeps the content on the server, and the cookie holds only a signed number.

## Data that start programs
To turn an object into a text or into bytes is called **serialization**. The way back is **deserialization**. Some formats store only values. Others store whole objects, with the order how to build them:

| Format | Can start functions while it is read? |
|---|---|
| JSON | no |
| Python `pickle` | **yes** |
| YAML with `yaml.load` and an unsafe loader | **yes**. `yaml.safe_load`: no |
| Java and PHP object formats | **yes** |

```python
class Surprise:
    def __reduce__(self):              # "to build me again, call this function"
        return print, ("a line from the file",)
```
When `pickle.loads` reads this object, it calls `print`. The file could name any other function. The documentation of Python says: only unpickle data that you trust.

The cure: read foreign data as JSON, and take only the fields that you know:
```python
try:
    view = json.loads(file.read())
except ValueError:
    abort(400)
```

## A message without a sender
When programs talk to each other, there is no sign-in page. An address that nobody knows is no protection. Two programs can share a key, and use an **HMAC** (module 20):

1. The sender calculates the HMAC-SHA256 of the message with the key, and puts it into a header.
2. The receiver calculates it again, with the same key and the bytes that have arrived.
3. Equal? Then the sender knows the key, and nobody has changed a sign.

```python
right = hmac.new(app.config["OFFICE_KEY"].encode(), request.get_data(), hashlib.sha256).hexdigest()
if not hmac.compare_digest(right, request.headers.get("X-Signature", "")):
    abort(403)
news = request.get_json()
```
- `request.get_data()` gives the raw bytes. Do not write the JSON again before you check it. One space more, and the hash is another one.
- `compare_digest` needs the same time for every wrong value. `==` does not.
- Check **first**, then use the message.

Many services sign their messages (**webhooks**) in this way. In a strict system, the time is a part of the signed text. Then nobody can send an old message once more. In JavaScript: `crypto.createHmac('sha256', key).update(raw).digest('hex')` and `crypto.timingSafeEqual`.

When the receiver should not be able to write messages himself, take a **digital signature** with a key pair in place of a shared key. Updates of software work like this.

## Fields that nobody asked for
```python
user.update(request.form.to_dict())      # takes everything
```
The form shows two fields. A request can contain any others. This is **mass assignment**. In JavaScript it looks like this: `Object.assign(user, req.body)`. Name what may be changed:
```python
for field in ("phone", "ship"):
    if field in request.form:
        user[field] = request.form[field]
```

## Trust, but check
- Few foreign scripts, own copies, versions in the names.
- Sign what goes out and comes back. Look facts up yourself.
- Simple formats for foreign data.
- Signed messages between programs, signed updates, signed commits and builds (module 26).
- Nobody can bring code to the server alone: a second person looks at it.

## Walkthrough
1. View the source of the start page, look for `<script src=`.
2. Calculate the SHA-384 of the foreign file.
3. Sign in as owen, decode the cookie `chart_user`.
4. Encode a text with the role `captain`, send it as cookie to `/captain`.
5. `python3 tools/strange.py`, send the file, read the journal.
6. `curl --json '{"place": "North Channel", "depth": 2}'` to `/api/charts`.
7. Copy `vendor/compass-1.4.js` to `static/`, change the template.
8. `session["name"]` in `remember`, `current` and `forget`.
9. `json.loads` with `except ValueError`.
10. HMAC of `request.get_data()`, `compare_digest`, 403.
11. Sign the right depth with `python3 -m tools.sign`, send it with the header.
12. Only `phone` and `ship` in `profile()`.
13. `retest`

## Further reading
- [OWASP Top 10:2025, A08 Software or Data Integrity Failures](https://owasp.org/Top10/2025/A08_2025-Software_or_Data_Integrity_Failures/)
- [MDN: Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)
- [Python: the warning at the top of pickle](https://docs.python.org/3/library/pickle.html)
- [OWASP Cheat Sheet: Mass Assignment](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html)
