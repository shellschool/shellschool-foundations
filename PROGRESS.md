# Module 20 Cryptography: progress
(removed before publishing)

## State
All 17 labs are written: lab.yaml, lesson, guide, rabbit holes, browser steps in tests/by-hand/20-cryptography.mjs. Labs 1 to 16 were played at desktop size.

## Next
1. Lab 17 at desktop size, then the whole module at desktop, laptop, tablet, phone
2. Rabbit holes in the browser, screenshots (desktop and phone of each lab), light theme
3. Report

## Decisions
- Binary data in pipes: strings of bytes that a kit tool prints are remembered in RAW (bytes.js), so the next tool reads them as bytes and not as UTF-8 text.
- No private keys as PEM in the repository. Keys of the labs come from seeds or from fixtures.js and are built when the lab starts.
- Conditions check the result (a signature that verifies, a file that decrypts), not the typed text.
- john is a training copy: it opens only hashes that were made on this lab computer (MADE in kdf.js), and shows the time of the real program without waiting for it.
- cryptsetup works on the simulated disks (luks.js). The learner never sees a raw LUKS body, only the header.

## Tests
node tests/mods/20-crypto-lib.test.mjs        the mathematics, against published vectors, Node and openssl
node tests/mods/20-crypto-kit.test.mjs 6000   random command lines, Galley, known answers
node tests/mods/headless.mjs 20-crypt         all typed answers of the labs
node tests/play.mjs desktop --lab 20-crypt    in the browser
