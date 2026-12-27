# Number 4101 is not yours

## What you'll learn
- Why a correct sign-in is only half of the work
- Five common forms of broken access control, in real code
- How to repair them on the server
- How to test a repair, and how an attack looks in a log

## The most common hole
**Broken access control** means: the system knows who you are, and still lets you do what you may not do. It is number one in the OWASP Top 10, the best-known list of holes in web programs, in 2021 and again in 2025.

There is no clever trick in it. Somebody forgot to ask a question. No scanner can find that easily, because the answer looks perfect: status 200, correct data, only for the wrong person.

## The program
Locker is written in **Python** with **Flask**, a small library for websites. (In this lab it is a reduced copy.) You need to read four things:

```
@app.get("/api/payslips/<number>")
def one_payslip(number):
    slip = payslips.get(number)
    if slip is None:
        abort(404)
    return {"number": number, **slip}
```

- The line with `@` says which address the function answers.
- `<number>` is a part of the address. It becomes the variable `number`.
- `abort(404)` ends the function with this status.
- `session["user"]` is the login name. It comes from the server, not from the visitor. `me()["role"]` is the role of this person.

Do you see what is missing? The function never asks *who* wants the payslip.

## Five holes

**1. The owner is not checked.** This is called **IDOR**, insecure direct object reference. In lists about APIs it is called BOLA. The address holds a number, you change the number, you get the thing of somebody else.

```
if slip is None or (slip["owner"] != session["user"] and me()["role"] != "pay"):
    abort(404)
```

**2. The function is open for every role.** The page hides a button, and the programmer feels safe. But the button only sends a request, and everybody can send requests. Put the question into the function:

```
if me()["role"] != "pay":
    abort(403)
```

**3. The rule believes the request.** The code asks for the role, but it takes the answer from the visitor: `request.json.get("role")`. That is like a guard who asks "Are you the boss?" and accepts "Yes". Hidden fields, cookies without a signature and headers are the same. Take the role from the server: `me()["role"]`.

**4. The visitor may set every field.** This is called **mass assignment**. The function takes all fields from the request and stores them, because it is short and practical. So the visitor sends one field more: `{"role": "boss"}`. The answer is a short list of fields that may change:

```
for field in ("phone", "address"):
    if field in request.json:
        me()[field] = request.json[field]
```

**5. An old version was forgotten.** The new address is safe, the old one is still running. Keep a list of all addresses of a program, and switch off what nobody uses.

## How to do it better from the start
- **Deny by default.** Everything is closed until a rule opens it. Locker has one good example: `@app.before_request` runs before every function and refuses visitors who are not signed in. A new function cannot forget it.
- **One place for the rules.** Ten functions with ten small checks will have one mistake. A policy file, as in the lab with Cedar, keeps them together.
- **Test both sides.** After each repair ask: does the wrong person get a refusal? And does the right person still get in? Many repairs fail at the second question.
- **Write such tests down.** "Mary asks for the payslip of Paige: 404" is one line of a test program. Then nobody can break it again in silence.

## Tools for this lab
`curl` can keep the session of Mary in a file, as you know from the module on cookies:

```
L=https://locker.harbourline.lab
curl -s -c jar -d 'user=mary&password=Lantern-Quay-7' $L/login
curl -s -b jar $L/api/payslips/4102
```

Send JSON with another method:

```
curl -s -b jar -X PATCH -H 'Content-Type: application/json' -d '{"phone": "+44 7700 900111"}' $L/api/me
```

Many numbers, and only the status of each:

```
for n in $(seq 4101 4114); do curl -s -b jar -o /dev/null -w "$n %{http_code}\n" $L/api/payslips/$n; done
```

Edit the program with the app **Editor** or with `nano`. Python counts the spaces at the beginning of a line, so keep them exact: four for each step. Then start it again:

```
sudo systemctl restart locker
sudo journalctl -u locker -n 20      # if the page says 502
```

The journal shows the line with the mistake. After each restart, the lab tests your program with a fresh copy of the data. It does not matter how you write the repair, only what it does.

## Reading the log
One line looks innocent: `user=owen ... GET /api/payslips/4103 200`. Look at many:

- One account asks for **many different** numbers, one per second.
- There are many **404** between them, because he guesses.
- The address or the hour does not fit the person.

Good alarms count this. "More than 10 different payslips per account and hour" would have rung at 22:14:12. After your repair, each refusal is a line with 404 or 403. Somebody with many of those is worth a call.

## Walkthrough
For each hole do the same four steps: find it in the code, use it once as Mary, close it, test it.

1. Sign in with Tide, then `Open 4102`.
2. Change the number in the address bar.
3. `grep` for the address of the stranger, and count with `wc -l`.
4. `one_payslip`: the first example under "Five holes". Then restart.
5. The loop with `seq` from "Tools for this lab".
6. `grep staff` in `/locker.js`, then open the address.
7. `staff`: two lines, the second example.
8. `curl` with JSON `{"role": "boss"}` to `/api/holidays/31/approve`.
9. `approve`: take the role from `me()`.
10. `PATCH /api/me` with one field more than the page sends.
11. `change_me`: only two fields. Then set the role of Mary back in `data.json`, and restart. The hole is closed, but she was still a boss in the data.
12. The last two lines of the stranger in the log.
13. Delete the old function, from its `@` line to the end.
14. The five cards: which question did nobody ask?

Only use the account that was given to you for the test. Here you have the permission of Lily. On a foreign website, changing a number in the address to look at the data of others can be a crime, even if it is so easy.

**Mistakes to avoid**
- Checking in the page only.
- Refusing everybody. The pay office still has to work.
- Repairing the new address and forgetting the old one.
- Forgetting the restart. The program reads its file only when it starts.

## Further reading
- [OWASP Top 10: Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)
- [OWASP cheat sheet: Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OWASP API Security: Broken Object Level Authorization](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)
- [Flask: Quickstart](https://flask.palletsprojects.com/en/stable/quickstart/)
