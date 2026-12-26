# Module 20 Cryptography: progress
(removed before publishing)

## Plan
Kit `src/kits/crypto`, used on a normal Linux machine with `kits: [crypto]`.
Pure maths first (no DOM, tested in Node against published vectors, openssl, python), then commands, then windows, then labs.

17 labs: 01-encoding 02-classical 03-randomness 04-hashing 05-passwords 06-mac 07-aes 08-modes 09-rsa 10-key-exchange 11-curves 12-signatures 13-certificates 14-tls 15-at-rest 16-mistakes 17-case-file

## Decisions
- Binary data in pipes: strings of bytes that a kit tool prints are remembered in RAW (bytes.js), so the next tool reads them as bytes and not as UTF-8 text.
- No private keys as PEM in the repository. Keys of the labs come from seeds or from fixtures.js and are built when the lab starts.
- Conditions check the result (a signature that verifies, a file that decrypts), not the typed text.

## Done
(nothing yet)
