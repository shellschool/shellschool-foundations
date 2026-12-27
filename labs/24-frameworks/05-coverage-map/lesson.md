# A map of what you can see

## What you'll learn
- What a layer is, and what scores, colours and comments mean
- How to put two layers over each other and find the holes
- How to work with layer files and jq
- Which sentence such a map allows, and which it does not

## Layers
The ATT&CK matrix is always the same. What you know about it is not. A **layer** is your own transparent sheet on top of the matrix: some fields get a **score**, a colour or a comment. One layer can say "these ways were seen", another one "this we notice".

Many teams use a free tool of MITRE for this, the **ATT&CK Navigator**. It runs in the browser. The Coverage Map of this lab works in the same way: the same tabs, the same three groups of controls, the same score expressions, and the same file format. What you learn here, you find again there. We left out some things: the other two matrices, export as Excel or picture, links and metadata, and the assistant for old layers.

| Part | What you do with it |
|---|---|
| Tabs at the top | Every open layer has a tab and a letter: a, b, c. The plus opens a new tab |
| Selection controls | Search, select many at once, deselect |
| Layer controls | Settings (name), download as JSON, filters, sorting, color setup, sub-techniques |
| Technique controls | For the selected fields: switch off, background color, scoring, comment, clear |
| Legend | At the bottom right: what does each colour mean? |

You select a field with a click. With Ctrl or Shift you add more. The small bar at the right side of a field opens its sub-techniques. A dark number there means: some of them have a mark.

## Scores and colours
A score is only a number. **You decide what it means**, and you must write it down. Usual choices:

- **0 or 1:** no, yes.
- **0 to 3:** nothing, data only, an alarm, a tested alarm.
- **0 to 100:** how sure you are to notice it.

The **Color setup** turns the score into a colour, between a low and a high value. A new layer expects 0 to 100. If you use only 0 and 1, change the high value to 1. Otherwise 1 has nearly the same colour as 0.

**0 is not the same as empty.** 0 says: we looked, and there is nothing. Empty says: nobody has looked.

## Two layers make a third one
Now the best part. Open a new tab, *Create Layer from Other Layers*, and write a **score expression** with the letters of the layers:

| Expression | Result, with a = seen, b = noticed |
|---|---|
| `a and b` | Seen, and we notice it |
| `a and not b` | Seen, and we do **not** notice it: the gaps |
| `b and not a` | We notice it, but nobody has seen it here |
| `a + b` | 2 where both have a mark |
| `(a + b) / 2` | The average |
| `a > 50 ? 1 : 0` | 1 where a is larger than 50, otherwise 0 |

A gap is no reason for panic. It tells you where to look next. Begin with the gaps that attackers near you really use, and ask which **source of data** helps with the most of them.

## The file behind it
*Download layer as JSON* writes the layer as a file. Here it goes into `~/layers`. You can read it, compare it, and make it with a script:

```
{
    "name": "ours",
    "versions": { "attack": "20", "navigator": "5.3.2", "layer": "4.5" },
    "domain": "enterprise-attack",
    "techniques": [
        { "techniqueID": "T1486", "score": 1, "comment": "", "enabled": true }
    ]
}
```

```
jq '.versions.attack' FILE                                      with which ATT&CK was it made?
jq '.techniques | length' FILE                                  how many entries?
jq '[.techniques[] | select(.score == 1)] | length' FILE        how many with the score 1?
jq -r '.techniques[] | select(.comment != "") | "\(.techniqueID) \(.comment)"' FILE
```

A layer from `a and not b` also has entries with the score 0. So count with `select`, not with `length`.

**Old layers.** If a number was replaced since then, the field is missing after opening. The program tells you which one. Look it up in the library and add the new number.

## What a field does not say
A coloured field means: there is at least **one** alarm for **one** way of doing it, on **some** computers. It does not mean "protected". Three questions for every field:

1. Was the alarm **tested**, and when?
2. **Where** does it work: on all computers, or only on the servers?
3. **How many** ways are there to do the same thing? PowerShell has dozens of them.

So never write "we cover 33 per cent of ATT&CK". Write: of *these* 18 ways that were seen *here*, we have alarms for 6, tested on this day, with this limit. MITRE itself warns that covering all techniques does not guarantee protection.

## Walkthrough
1. Coverage Map, `Open Existing Layer`, carriers.json.
2. `jq '.techniques | length' ~/layers/carriers.json`: 18.
3. T1105 has the comment "3 of 4 members".
4. New tab, `Create New Layer`, Enterprise. Layer settings: name `ours`.
5. Search & Multiselect: search each number and press select. Then Scoring: 1.
6. Color setup: high value 1.
7. Select T1021.001, Comment: only on the servers.
8. Download layer as JSON. `jq .versions ~/layers/ours.json`: attack 20.
9. New tab, `Create Layer from Other Layers`: name `gaps`, expression `a and not b`.
10. Download. `jq '[.techniques[] | select(.score == 1)] | length' ~/layers/gaps.json`: 12.
11. Open martin-2025.json: T1070.001 is missing. In the library: T1685.005.
12. Decisions: starts of programs with the command line. And a comment in the field.
13. Draft B.

## Further reading
- [ATT&CK Navigator, the real tool](https://mitre-attack.github.io/attack-navigator/)
- [ATT&CK Navigator on GitHub: how to use it](https://github.com/mitre-attack/attack-navigator/blob/master/USAGE.md)
- [Layer file format](https://github.com/mitre-attack/attack-navigator/tree/master/layers)
