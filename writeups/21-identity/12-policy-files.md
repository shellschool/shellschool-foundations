# Rules in a file

In the archive of Harbourline, a text file decides who may read, change and approve. One forgotten line for a test allows everything. Clean it up, write rules for jobs, departments, amounts and office hours, and test each of them before anybody uses it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/21-identity/12-policy-files) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One line too much

### 1. Every decision is written down in `/var/log/papers/decisions.log`. Who opened `wages-nov` yesterday, although he is a trainee?

The archive writes down who wanted what, what the answer was, and which rule gave it. That is a good log. Nobody had read it.

- Each line is a JSON object. `jq` can choose lines with `select`.
- `jq -c 'select(.resource == "wages-nov")' /var/log/papers/decisions.log`

**Answer:** `tyler`

### 2. Ask the rules without the archive: may `tyler` do the action `delete` on `wages-nov`? And with `-v`: which policy decided it?

You do not need the archive to find out what the rules say. The program takes the same two files and gives the same answer. With `-v` it also tells you why.

- The command `cedar authorize` needs the rules, the entities, and the three parts of the request.
- `cedar authorize -v --policies policies.cedar --entities entities.json --principal 'User::"tyler"' --action 'Action::"delete"' --resource 'Doc::"wages-nov"'`

**Answer:** `policy1`

### 3. Take the rule for the test out of `policies.cedar`. After that, Tyler may only read the tide plan

"Only for the test on Tuesday." The test is long over. This one line made all others useless. Take it out, and see how much a missing rule does: from now on, nothing is allowed that nobody has allowed.

```
sed -i '/only for the test/d; /^permit(principal, action, resource);/d' policies.cedar
```

## Jobs and departments

### 4. Owen has written a rule in `draft.cedar`, but it has a mistake. Let `cedar check-parse` find it. In which line is it?

Owen has the right idea, and one letter is missing. The archive would refuse everything with such a file. So let the program read it first. It points at the place with a small arrow.

- `cedar check-parse --policies draft.cedar`
- The numbers in the brackets are line and column.

**Answer:** `7`

### 5. Repair the mistake, and add the rule to `policies.cedar`: a clerk may read the papers of his own department

The first half of the rule is about the job: clerks. The second half compares two facts, one of the person and one of the paper. So you need no list of people, and no list of papers.

```
sed -i 's/dept = resource/dept == resource/' draft.cedar
cat draft.cedar >> policies.cedar
cedar check-parse --policies policies.cedar
```

### 6. Now the real archive. Read `offer-17` as lily with `curl`, and then `invoice-88`. One must work, the other one must be refused

The archive has read the new file already, nothing has to be restarted. Test both halves: what must work, and what must not.

```
curl -s -u lily:Tide-Table-88 https://papers.harbourline.lab/papers/offer-17
curl -s -u lily:Tide-Table-88 https://papers.harbourline.lab/papers/invoice-88
```

### 7. Write a rule: the **owner** of a paper may `edit` it, as long as its `status` is `draft`

"Owner" is no role. It is a relation between one person and one paper. That is something that roles alone cannot say. And a paper that is approved must not change any more.

```
echo 'permit(principal, action == Action::"edit", resource) when { resource.owner == principal && resource.status == "draft" };' >> policies.cedar
```

### 8. Managers may `approve` papers with an `amount` of 5000 or less, but never their own

Money needs four eyes. Martin may say yes to the offer of Lily. He may not say yes to his own gangway. Nobody means that he is dishonest. The rule protects him, too.

```
echo 'permit(principal in Role::"manager", action == Action::"approve", resource) when { resource.amount <= 5000 } unless { resource.owner == principal };' >> policies.cedar
```

## Never

### 9. People with the role `admin` may `read` and `delete` everything. For now, everything

An administrator cleans up the archive, so she needs two actions for all papers. She does not need to change or approve anything. Even an admin gets a list, and not a star.

```
echo 'permit(principal in Role::"admin", action in [Action::"read", Action::"delete"], resource);' >> policies.cedar
```

### 10. Everything, except secrets: nobody outside the department `finance` may do anything with a paper that is `secret`, not even an admin

You could write "except secrets" into every rule. Somebody would forget it in the next one. A `forbid` stands above all of them, also above those that somebody writes next year.

```
echo 'forbid(principal, action, resource) when { resource.secret } unless { principal.dept == "finance" };' >> policies.cedar
```

### 11. Deleting is only possible between 8 and 18 o'clock. Forbid it for all other hours, with `context.hour`, and test it with `morning.json` and `night.json`

Nobody deletes papers at eleven in the evening, except by mistake or with bad intentions. The archive tells the rules what time it is. In your test, the two small files do that.

```
echo 'forbid(principal, action == Action::"delete", resource) unless { context.hour >= 8 && context.hour < 18 };' >> policies.cedar
cedar authorize --policies policies.cedar --entities entities.json --principal 'User::"paige"' --action 'Action::"delete"' --resource 'Doc::"offer-17"' --context night.json
```

### 12. What happens when nobody tells the rules what time it is? Ask without `--context`. The answer must be DENY

A new program asks the rules and forgets to send the time. Cedar says honestly: this rule has an error, I leave it out. And then the permit of the admin is all that is left. The strictest rule of the file has gone, exactly when something went wrong.

```
sed -i 's/unless { context.hour >= 8/unless { context has hour \&\& context.hour >= 8/' policies.cedar
cedar authorize --policies policies.cedar --entities entities.json --principal 'User::"paige"' --action 'Action::"delete"' --resource 'Doc::"offer-17"'
```

### 13. Good news: Tyler becomes a clerk. Change this in `entities.json`. No rule has to be touched

This is what all the work was for. A new job, one word in one file, and everything is right at once. The rules do not know Tyler, they know clerks.

```
sed -i '/"tyler"/s/trainee/clerk/' entities.json
curl -s -u tyler:Gangway-Blue-6 https://papers.harbourline.lab/papers/offer-17
```
