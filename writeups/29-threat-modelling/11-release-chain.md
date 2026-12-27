# From the folder to the customer

The code is clean. Between the code and the customer there are still a wrong setting, a forgotten part and a stranger who changes a file. Look at the running shop, write its parts list, and sign what you deliver.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/11-release-chain) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look at it while it runs

### 1. Pack the shop with `shopctl build`, and put the bundle on the test server: `shopctl deploy staging FILE`

The bundle is one file with everything that belongs to the shop. It is built once, and then the same file goes from station to station. The first station is staging: it looks like the real shop, and nobody orders there.

```
shopctl build
shopctl deploy staging dist/chandlery-1.4.0.bundle
```

### 2. Look at the running shop from outside: `tidewalk baseline -t https://staging.chandlery.example`. How many warnings does it have?

The program now visits the shop like a curious customer, and looks at each answer. It knows nothing about the code. Read the lines from top to bottom: first what is fine, then what is not.

- Copy the command from the task. The address begins with `https://staging`.
- Each problem has one line with `WARN-NEW`. The last line has the sums.

**Answer:** `7`

### 3. Would a pipeline stop here? Scan again, and look at the exit code with `echo $?`

You remember the last lab: a gate is a program that does not end with 0. This one has more than two answers. A pipeline stops at every number except 0, so you must know what each one means.

- First the scan, then directly `echo $?`. Nothing may come between them.
- The table in the lesson explains the numbers.

**Answer:** `2`

### 4. The debug page must never reach a customer. Write a rule file with `-g tidewalk.conf`, and change the line of check 10023 from `WARN` to `FAIL`

Not every warning has the same weight. A missing header can wait until tomorrow. The debug page shows passwords and paths of the server to everybody, and it has been open once already. So you give this check another word in the file.

```
tidewalk baseline -g tidewalk.conf -t https://staging.chandlery.example
sed -i '/^10023/s/WARN/FAIL/' tidewalk.conf
```

### 5. Repair `config/shop.toml`: no debug page, and the cookie travels only over https. Build again and put it on staging

The code is the same, and only two words in a settings file are wrong. No scan of the code can know what is right here: on the computer of Nora, the debug page is useful. On the way to the customers, it must be off.

```
sed -i 's/^debug = true/debug = false/; s/^cookie_secure = false/cookie_secure = true/' config/shop.toml
shopctl build
shopctl deploy staging dist/chandlery-1.4.0.bundle
```

### 6. Repair `config/headers.conf`: four headers are missing, and one says too much. Build, deploy to staging, and scan, until no warning is left

These lines cost nothing, and each of them switches on a protection that waits in every browser. One header does the opposite: it tells every visitor which version runs here, so that he only has to look it up in a list of holes.

```
printf '%s\n' '# Headers that the web server adds to every answer' 'Server: chandlery' 'X-Content-Type-Options: nosniff' 'X-Frame-Options: DENY' 'Strict-Transport-Security: max-age=31536000' "Content-Security-Policy: default-src 'self'; frame-ancestors 'none'" > config/headers.conf
shopctl build
shopctl deploy staging dist/chandlery-1.4.0.bundle
tidewalk baseline -c tidewalk.conf -t https://staging.chandlery.example
```

## What is in it?

### 7. Write the parts list of this version: `partslist . -o cyclonedx-json=sbom.cdx.json`

For each version that you deliver, you keep a list of its parts. It costs one line in the pipeline. On the day on which you need it, you cannot make it any more, because nobody knows exactly what was inside the version of last March.

```
partslist . -o cyclonedx-json=sbom.cdx.json
```

### 8. The lawyer asks: which part of the shop has the licence `GPL-3.0-only`? Ask the parts list

A part is not only code. It also has conditions. With this licence, you may have to give away your own code when you pass the program on. Whether this matters here, a lawyer must say. You can tell him in ten seconds what is inside.

- The answer stands in `sbom.cdx.json`. Search for `GPL`.
- `grep -B 8 GPL sbom.cdx.json`, or the longer question with `jq` from the lesson.

**Answer:** `colour-tar`

### 9. And without the code: `cargocheck sbom sbom.cdx.json`. Which part has a hole? Raise its version in `requirements.txt` to the repaired one, and write the parts list again

Imagine that a month has passed. Nobody has changed the shop, but the world has found a new hole. The list is enough to see it. You need no code, no build and nobody from the team. Then you raise the version, as in the last lab.

```
sed -i 's/pdf-press==4.0.3/pdf-press==4.1.0/' requirements.txt
partslist . -o cyclonedx-json=sbom.cdx.json
```

## Signed and delivered

### 10. Make a pair of keys with `seal generate-key-pair`. Take care that Git will never take the private one

Two files are made. One of them may hang on the notice board. The other one is your signature, and whoever has it can speak in your name. So the name of the private one goes into `.gitignore`, best before it exists.

```
echo seal.key >> .gitignore
seal generate-key-pair
```

### 11. Build once more, and sign the bundle. The signature goes into a file with the same name and `.sig` at the end

Since the last build, you have changed a part. So build once more, and then sign exactly this file. The signature fits only to it: change one letter, and it is worthless. That is what it is for.

```
shopctl build
seal sign-blob --key seal.key --bundle dist/chandlery-1.4.0.bundle.sig dist/chandlery-1.4.0.bundle
```

### 12. Tell production which key to believe: `shopctl trust seal.pub`. Then bring the signed bundle to the customers

Production does not believe you. It believes a signature. For this it needs your public key, once. From now on it does not matter who copies the file, and over which way: production checks it at the door.

```
shopctl trust seal.pub
shopctl deploy production dist/chandlery-1.4.0.bundle
```

### 13. Now play the stranger. Copy the bundle and its signature to `/tmp`, change something in the copy, and try to deploy it to production

A protection is proved when it has said no once. You are the stranger who has got into the storage. You may change the file as you like, but you have no private key. Look at what production answers.

```
cp dist/chandlery-1.4.0.bundle dist/chandlery-1.4.0.bundle.sig /tmp/
echo x >> /tmp/chandlery-1.4.0.bundle
shopctl deploy production /tmp/chandlery-1.4.0.bundle
```

### 14. `deploy.sh` does the right things in the wrong order. Bring them into the right one: nothing reaches production before it was looked at and signed

You have done everything by hand. The script does it for the next version, but look at its order: the customers get the shop first, and then somebody looks at it. The first line, `set -euo pipefail`, already stops at an error. So the order decides what can be stopped.

```
sed -i '/deploy production/d' deploy.sh; echo 'shopctl deploy production "$F"' >> deploy.sh
```
