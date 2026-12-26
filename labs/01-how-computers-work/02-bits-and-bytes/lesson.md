# Read raw bytes

## What you'll learn
- How eight switches can be a number, a letter or part of a program
- How to read a hex dump
- How to tell what a file really is, whatever its name says

## Bits and bytes
A **bit** is one switch: 0 or 1. Eight of them make a **byte**. Each switch is worth twice the one to its right:

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 1 | 0 | 0 | 1 | 1 |

Add up the ones that are on: 64 + 16 + 2 + 1 = 83. In **ASCII**, the table that gives letters a number, 83 is the letter S.

## Hexadecimal
Long rows of 0 and 1 are hard to read, so people group them in fours. Each group of four becomes one **hex digit**: 0 to 9, then A to F for 10 to 15.

`0101 0011` becomes `53`. Two hex digits are always exactly one byte. You will often see `0x` in front, like `0x53`. It only means "this is hex".

## Sizes
| Name | Bytes |
|---|---|
| 1 KB | 1,000 |
| 1 KiB | 1,024 |
| 1 MB / 1 MiB | 1,000,000 / 1,048,576 |
| 1 GB / 1 GiB | 1,000,000,000 / 1,073,741,824 |

Disk makers use the first kind and many programs show the second, so a "1 TB" drive shows up as about 931 GB.

## Little-endian
Most computers store the **smallest byte first**. The number 1,337 is `0x0539`, but in memory you see `39 05`. When you read a dump, take multi-byte numbers from right to left.

## File signatures
Programs do not trust file names, and neither should you. Most formats start with fixed bytes, called a **signature** or magic number: `%PDF` for a PDF, `FF D8 FF` for a JPEG, `MZ` for a Windows program.

Attackers rename programs so they look like invoices. This is called **masquerading**. One look at the first bytes gives them away.

## Walkthrough
1. In the Byte Workbench, turn on 64, 16, 2 and 1.
2. Turn on every switch: 255. Type 2F in the Hexadecimal box: 47.
3. Open the Hex Viewer, choose manual-berth-crane.pdf and drag over the first four bytes.
4. Choose invoice-4471.pdf. It starts with 4D 5A. Press Mark as suspicious.
5. Type SHELLSCHOOL in the Find box, press Enter, and copy the text you find.
6. 39 05 backwards is 0x0539, which is 1,337.

## Further reading
- [MITRE ATT&CK T1036.008: Masquerade File Type](https://attack.mitre.org/techniques/T1036/008/)
- [RFC 4648: Base16, Base32 and Base64](https://www.rfc-editor.org/rfc/rfc4648)
