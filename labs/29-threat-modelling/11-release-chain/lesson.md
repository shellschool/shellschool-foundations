# From the folder to the customer

## What you'll learn
- What a dynamic scan sees that a static one cannot
- Which headers and cookie settings a website needs
- What a parts list answers
- How a signature protects the way to the server

## The last metres
The code has been checked. Now it is packed, put on a server and started with settings. Each of these steps can go wrong, and each can be attacked:

```
code  >  build  >  bundle  >  storage  >  staging  >  production
            |                    |            |
      wrong part?       changed by somebody?  wrong setting?
```

This way is called the **software supply chain**, together with the parts of others that you use. In December 2020 it became known that attackers had been inside the build system of a company called SolarWinds. The code in the repository was clean. The finished updates were not, and about 18,000 customers installed them.

**Staging** is a copy of the shop that looks like the real one, with made-up data. You may attack it, break it and scan it. Customers see **production**.

The tools of this lab are invented. `tidewalk` works like the baseline scan of ZAP, `partslist` like Syft, and `seal` like Cosign.

## Look at it while it runs
**DAST** means dynamic application security testing. The program behaves like a visitor: it opens pages and looks at the answers. It needs no code, and it does not matter in which language the shop is written.

```
shopctl build
shopctl deploy staging dist/chandlery-1.4.0.bundle
tidewalk baseline -t https://staging.chandlery.example
```

Each check has a number and a result: `PASS`, `WARN-NEW` or `FAIL-NEW`. The exit code tells the pipeline what to do:

| Exit code | Meaning |
|---|---|
| 0 | Everything passed |
| 1 | At least one `FAIL` |
| 2 | At least one `WARN`, no `FAIL` |
| 3 | The scan itself did not work |

With `-g FILE` you get a file with all rules. Change `WARN` to `FAIL` for what you never want to see, or to `IGNORE` for what does not matter here. With `-c FILE` the scan uses it. Between the number and the word stands a tab.

A **baseline** scan only looks. An **active** scan also attacks: it tries thousands of odd inputs. Do that only on staging, never where customers are, and only on systems that are yours.

## Headers and cookies
With every page, the server sends **headers**: short lines for the browser. Some of them switch on protections that every browser has. You know them from the modules about HTTP and cookies.

| Line for `config/headers.conf` | It means | Check |
|---|---|---|
| `X-Content-Type-Options: nosniff` | Do not guess what a file is | 10021 |
| `X-Frame-Options: DENY` | Nobody may show this page inside another one | 10020 |
| `Strict-Transport-Security: max-age=31536000` | For one year, use only https here | 10035 |
| `Content-Security-Policy: default-src 'self'; frame-ancestors 'none'` | Load scripts and pictures only from here | 10038 |
| `Server: chandlery` | A name without a version. Nobody needs to know more | 10036 |

`frame-ancestors` in the content security policy does the same as `X-Frame-Options`. One of them is enough for the check.

| Line for `config/shop.toml` | It means | Check |
|---|---|---|
| `debug = false` | No page with the inside of the program | 10023 |
| `cookie_secure = true` | The cookie travels only over https | 10011 |
| `cookie_httponly = true` | Scripts cannot read it | 10010 |
| `cookie_samesite = "Lax"` | Other websites cannot use it easily | 10054 |

After each change: build again, deploy again, scan again. Staging shows what was deployed, not what lies in your folder.

## The parts list
An **SBOM**, a software bill of materials, lists all parts of a version with their numbers. **CycloneDX** and **SPDX** are the two usual formats. Module 23 has introduced them. In a pipeline you write one for **each** version, and keep it beside the version. Then you can answer questions, also years later and without the code:

```
partslist . -o cyclonedx-json=sbom.cdx.json
jq -r '.components[] | .name + " " + .version' sbom.cdx.json
jq -r '.components[] | select(.licenses[]?.license.id == "GPL-3.0-only") | .name' sbom.cdx.json
cargocheck sbom sbom.cdx.json
```

- **Are we affected?** Compare the list with new holes, every day. A version that was clean in March can have a hole in May, although nobody has changed it.
- **May we do this?** Each part has a licence with conditions.

## Sign it
A **signature** answers two questions about a file: is it unchanged, and who has made it? It needs a pair of keys. The **private** key signs, and nobody else may have it. The **public** key checks, and everybody may have it. Module 20 explains the mathematics.

```
seal generate-key-pair
seal sign-blob --key seal.key --bundle FILE.sig FILE
seal verify-blob --key seal.pub --bundle FILE.sig FILE
```

*Blob* means: any file. The private key is protected by a password. It must never go into Git. Write its name into `.gitignore` **before** the next `git add`.

A signature that nobody checks is an ornament. So the last step belongs to the server: production knows your public key, and **refuses** everything without a good signature. Then the way between build and server does not matter any more. Whoever changes one letter in the storage has nothing.

In real pipelines, the private key lies in a key service, or there is none for longer than some minutes: with Sigstore, the pipeline signs with its own identity, and a public log keeps the proof. And there is more to say than "this file is from us". A **provenance** says from which code, by which pipeline and when it was built. The framework **SLSA** describes this in levels.

## The right order
Each step protects the next one, so the order matters:

1. **Build** once. What you test is what you deliver. Never build again for production.
2. **Staging**, and look at it.
3. **Sign**, only what has passed.
4. **Production** checks the signature.

If a step fails, the script stops. `set -euo pipefail` at the top takes care of that.

## Walkthrough
1. `shopctl build`, then `shopctl deploy staging dist/chandlery-1.4.0.bundle`.
2. The scan has **7** lines with `WARN-NEW`.
3. `echo $?` directly after it: **2**.
4. `tidewalk baseline -g tidewalk.conf -t https://staging.chandlery.example`, then change line 10023 to `FAIL`.
5. `debug = false` and `cookie_secure = true`. Build and deploy.
6. Four new lines in `headers.conf`, and `Server: chandlery`. Build, deploy, scan: exit code 0.
7. `partslist . -o cyclonedx-json=sbom.cdx.json`
8. The question with `jq`: **colour-tar**.
9. `pdf-press` has a hole. `pdf-press==4.1.0`, and a new list.
10. `echo seal.key >> .gitignore`, then `seal generate-key-pair`.
11. `shopctl build`, then `seal sign-blob` with the bundle.
12. `shopctl trust seal.pub`, then `shopctl deploy production`.
13. A changed copy is refused: the digest does not match.
14. In `deploy.sh`, the line with `production` goes to the end.

## Further reading
- [ZAP: Baseline scan](https://www.zaproxy.org/docs/docker/baseline-scan/)
- [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/)
- [SLSA: Supply-chain Levels for Software Artifacts](https://slsa.dev/spec/v1.2/)
- [Sigstore: Cosign](https://docs.sigstore.dev/)
