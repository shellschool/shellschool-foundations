# Rules in a file

## What you'll learn
- What "policy as code" means
- How to write rules in the language Cedar: for roles, departments, owners, amounts and times
- Why "no" must be the answer when nobody has thought of something
- How to test a rule, and how to find out why a decision was made

## Out of the program, into a file
In most programs, the question "may he do this?" is spread over a hundred places: `if user.role == "admin"` here, `if user.dept == ...` there. One place is always forgotten.

The other way: the program asks **one** question at one place, and a set of rules gives the answer. The rules stand in a file. You can read them, test them, keep them in Git and let a second person look at them. This is called **policy as code**. The part that decides is the **policy decision point**, and the part that asks and obeys is the **policy enforcement point**.

There are several such languages. The clouds have their own ones in JSON (next lab). **Open Policy Agent** uses the language Rego. In this lab you use **Cedar**, an open source language that was first made by Amazon, because you can read it like a sentence. The command `cedar` here knows the parts that you need. Its decisions were compared with those of the real one.

## Who, what, on what
A request has three parts: a **principal** (who), an **action** (what) and a **resource** (on what). A rule says for which of them it is meant:

```
permit(
  principal in Role::"clerk",
  action == Action::"read",
  resource
)
when { principal.dept == resource.dept };
```

Read it aloud: *permit, when a principal in the role clerk wants to read a resource, and his department is the department of the resource.*

| Part | Examples |
|---|---|
| Effect | `permit` or `forbid` |
| Exactly this one | `principal == User::"lily"` |
| Member of | `principal in Role::"clerk"`, `resource in Folder::"public"` |
| One of several actions | `action in [Action::"read", Action::"delete"]` |
| Everybody, everything | the bare word: `principal`, `action`, `resource` |
| Only if | `when { ... }` |
| Not if | `unless { ... }` |
| Comparing | `==`, `!=`, `<`, `<=`, `>`, `>=`, `&&` (and), `\|\|` (or), `!` (not) |
| Comment | `// text` |

Each rule ends with a **semicolon**. Texts stand in double quotes. A comparison has two equal signs.

The first line with the role is RBAC. The condition with the department is ABAC. You see how both work together.

**People and things** stand in `entities.json`. Each entry has an id, attributes, and parents:

```
{ "uid": {"type": "User", "id": "lily"}, "attrs": {"dept": "customs"}, "parents": [{"type": "Role", "id": "clerk"}] }
{ "uid": {"type": "Doc", "id": "offer-17"}, "attrs": {"owner": ..., "dept": "customs", "amount": 1200, "status": "draft", "secret": false} }
```

So `principal.dept`, `resource.owner`, `resource.amount` and `resource.secret` are attributes that a rule can use. `resource.owner == principal` asks whether the paper belongs to the person who asks.

**The moment** is the third source of facts: `context.hour` and `context.ip`. The archive fills them in for every request.

## Three laws
1. **Nothing is allowed that no `permit` allows.** This is default deny.
2. **One `forbid` beats every `permit`.** The order in the file does not matter.
3. **A rule with an error does not count.** If an attribute is missing, the rule is left out, and the program says so.

The third law has a trap. If a `permit` drops out, less is allowed. That is safe. If a `forbid` drops out, **more** is allowed. Look at this rule:

```
forbid(principal, action == Action::"delete", resource)
unless { context.hour >= 8 && context.hour < 18 };
```

If the program forgets to send the hour, the rule cannot be evaluated and is gone. At night, somebody deletes. So ask first whether the value is there:

```
unless { context has hour && context.hour >= 8 && context.hour < 18 };
```

Without an hour, `has` is false, the exception does not apply, and it stays forbidden. This is **fail closed**.

## Test before you use it
```
cedar check-parse --policies policies.cedar
cedar authorize -v --policies policies.cedar --entities entities.json \
  --principal 'User::"tyler"' --action 'Action::"delete"' --resource 'Doc::"wages-nov"'
```

`check-parse` looks only at the spelling, and shows line and column of a mistake. If it prints nothing, everything is fine. `authorize` answers `ALLOW` or `DENY`. With `-v` it names the rules that have decided. They are counted from 0: `policy0` is the first one in the file. `--context morning.json` adds the facts of the moment. The single quotes keep the shell away from the double quotes.

For every rule, test at least two cases: one that must work, and one that must **not**. People almost always forget the second one.

## In the archive
The archive reads both files for every request. If the rules cannot be read, it refuses everything. With curl you are one of the test users:

```
curl -u lily:Tide-Table-88 https://papers.harbourline.lab/papers/offer-17
```

Every decision goes into `/var/log/papers/decisions.log`, one JSON object on each line:

```
jq -c 'select(.decision == "allow" and .resource == "wages-nov")' /var/log/papers/decisions.log
```

With `by`, the log also says **which rule** it was. That is worth gold, when somebody asks one year later: why was he allowed to do that?

## Rules of this lab
| Job | Rule |
|---|---|
| Everybody | Read what is in the public folder |
| Clerks | Read the papers of their own department |
| Owners | Edit their paper, as long as it is a draft |
| Managers | Approve up to 5000 pounds, but not their own papers |
| Admins | Read and delete |
| Nobody | Touch a secret paper, unless he belongs to finance |
| Nobody | Delete outside 8 to 18 o'clock |

## Walkthrough
1. The command with `jq` from "In the archive".
2. The command with `authorize` from "Test before you use it".
3. `nano policies.cedar`: delete the last rule and its comment.
4. `cedar check-parse --policies draft.cedar`
5. `=` becomes `==`. Then `cat draft.cedar >> policies.cedar`.
6. `curl -u lily:Tide-Table-88` with both papers.
7. `permit(principal, action == Action::"edit", resource) when { resource.owner == principal && resource.status == "draft" };`
8. `permit(principal in Role::"manager", action == Action::"approve", resource) when { resource.amount <= 5000 } unless { resource.owner == principal };`
9. `permit(principal in Role::"admin", action in [Action::"read", Action::"delete"], resource);`
10. `forbid(principal, action, resource) when { resource.secret } unless { principal.dept == "finance" };`
11. The rule with `context.hour` from "Three laws".
12. `authorize` for paige, delete, offer-17, without a context. If it says ALLOW, add `context has hour &&`.
13. `entities.json`: in the line of tyler, `trainee` becomes `clerk`.

## Further reading
- [Cedar, the language guide](https://docs.cedarpolicy.com/)
- [Open Policy Agent](https://www.openpolicyagent.org/docs)
- [NIST SP 800-162, Guide to ABAC](https://csrc.nist.gov/pubs/sp/800/162/upd2/final)
- [Authorization Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
