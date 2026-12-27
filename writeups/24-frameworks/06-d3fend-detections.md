# D3FEND and good alarms

You know the ways of the attackers. Now learn the words for the ways of the defenders, and build three alarms yourself. An alarm has to find the attack, and it must not wake up Martin for every normal working day.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/06-d3fend-detections) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The other side

### 1. Look at all seven tactics in the **Defence Library**

You have spent some labs in the head of an attacker. Now change sides. D3FEND sorts everything that defenders do into seven tactics. Click through all of them once and read the line below the buttons. You will need the words in a moment.

- Model, Harden, Detect, Isolate, Deceive, Evict, Restore.

### 2. What does Harbourline do already? Sort the ten measures on the **Sorting Board**

Harbourline does a lot already, but nobody has ever sorted it. The board shows at one look where the company is strong and where nothing happens. Ask for each card: does it work before, during or after an attack?

- List: Model.
- Second proof, updates: Harden.
- Failed sign-ins: Detect.
- Network of the cranes, allowed programs: Isolate.
- False file: Deceive.
- Lock, end the program: Evict.
- Backup: Restore.

### 3. Password spraying is T1110.003. Which defences work on the same thing? Open the second tab of the library, and enter the number

Now the useful part. You have an attack, and you look for ideas. D3FEND shows which defences work on the same thing. For password spraying the thing is the password.

- Enter `T1110.003`, or click on the button with this number.

### 4. One of these defences is a trap. What is its number?

The list is long, and sorted by tactics. One idea in it is a little mean: you let the attacker find something that belongs to nobody. Whoever uses it has given himself away, because no honest person knows about it.

- Traps belong to one of the seven tactics. Which one?
- Scroll down to `Deceive`.

**Answer:** `D3-DUC`

## The alarm of Martin

### 5. Before you build something better: what is wrong with the alarm of Martin? First question in **The morning of Martin**

214 alarms, and the attack was number 97. Technically the rule is right: it has found the attack. Before you repair it, say clearly what is wrong with it. It is one of the most frequent mistakes in this work.

- A rule that nobody reads any more finds nothing.

### 6. **Rule Bench**, first tab. Let the rule *command contains -enc* run. How many false alarms does it give?

First step: begin wide. What do all variants of this attack have in common? The command is encoded, so that nobody can read it. Write one single line, run the rule, and look at what comes with it.

- In the Rule Bench, below `All of these must fit`, press `Add a line`.
- Choose the field `command`, then `contains`, and write `-enc`. Then `Run the rule`.

**Answer:** `4`

### 7. Now make it good: both attacks, no false alarm

Second step: look at the yellow lines. They have something in common, and it is not the user. Third step: write an exception that is as narrow as possible. It must not make the attacker invisible.

- `parent` `is` `tideagent.exe`.
- Then run the rule again.

## Count, not look

### 8. Second tab. Write the rule *result is fail*, without counting. How many lines does it find?

Second tab, another kind of attack. Begin as before with one simple line. You will see that a rule about single lines cannot work here: a mistyped password of Paige and a try of the attacker look exactly the same.

- Tab `2 Sign-ins`. Add a line: field `result`, comparison `is`, value `fail`.
- Run the rule and read `Lines that fit`.

**Answer:** `28`

### 9. Use **Count over time**, so that only the attacker is found, and neither the canteen nor Martin

Now count. The question is only: what? Martin has eleven failures, that is more than many attackers have. But all of them are for one account. The attacker is different: he has many accounts.

- At least `6`, different `user`, for the same `address`, within `10` minutes.
- Then run the rule.

## On your own

### 10. Third tab: write the rule for the uploads without help

Third tab, and this time you do all three steps alone. Begin wide: what is an upload to this service? Then look at the yellow lines: who does that for good reasons? You will need two exceptions.

- Exceptions: `user is backup`, and `agent starts with Tidebrowser`.
- The attacker uses curl and PowerShell.

### 11. Every rule was also saved as text, in `~/rules`. In `hidden-powershell.yml`: which ATT&CK tag does it have?

Rules are worth more when others can use them. That is why there is a common format, Sigma. Rule Bench saves each rule as such a text. Look at one, and find the line that connects it with the ATT&CK map.

- The files are in `~/rules`. A file appears when you have run the rule.
- `cat ~/rules/hidden-powershell.yml`

**Answer:** `attack.t1059.001`

### 12. An alarm needs care. Answer the two other questions in **The morning of Martin**

Two questions that come weeks later. One rule says nothing any more, and another one has got an exception that is too comfortable. Both have the same danger: everybody believes that somebody is watching.

- Make a test account yourself.
- And: whoever has the account of Martin becomes invisible.
