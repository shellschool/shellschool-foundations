# Attack trees: the cheapest way in

## What you'll learn
- How an attack tree is built, with OR and AND
- How to calculate the cheapest way to a goal
- Why some good protections change nothing
- How to spend a small budget well

## One goal, all ways
With STRIDE you went through the whole drawing and collected many threats. Now you take one of them, the one that keeps Mary awake, and turn the question round: *How would I do it?*

An **attack tree** has the goal of the attacker at the top. Below it stand the ways to get there, and below them the steps. The idea became famous in 1999, in an article by Bruce Schneier. His example was a safe: pick the lock, learn the combination, cut it open, or find out that it was installed badly.

```
Get the addresses of all customers                    OR
  Through the web shop                                OR
    Open every order by its number            £20
    Write a command into the search field     £300
  Take the disk with the copies                       AND
    Get into the building at night            £700
    Open the lock of the server room          £250
    Plug the disk into another computer       £0
```

The goal is always one sentence from the view of the attacker. "Hack the shop" is too vague. What does he want to *have* at the end?

## OR and AND
Every node with children is one of two kinds:

| Kind | Meaning | Price of the node |
|---|---|---|
| **OR** | One child is enough | The **cheapest** child |
| **AND** | All children are needed | The **sum** of all children |

In the example, the disk costs 700 + 250 + 0 = 950. The web shop costs the smaller one of 20 and 300, so 20. The goal costs the smallest number of all ways: 20.

When you are not sure, ask: "If he can do this one thing, is he through?" Yes means OR. "No, he still needs the other one" means AND.

## Prices are estimates
The price is what the attacker has to give: time, tools, knowledge, helpers, the danger of being caught. Nobody knows it exactly. Is it 20, 200, 2,000 or 20,000? That is good enough, because you only want to know the **order** of the ways.

You can put other things on the nodes instead: how likely it is, which knowledge is needed, whether anybody would notice it. The calculation then changes a little. For "would we notice?", the most hidden way is the one to worry about.

## Which way does he take?
Not the most elegant one, and not the one from the film. Most attackers take the cheapest way that works. In Attack Trees, this way is marked in red.

This leads to a surprise: **a protection on a way that he does not take changes nothing.** A steel door is a good thing. But as long as he can read all orders from his sofa for 20 pounds, he never sees the door.

So work like this:

1. Find the cheapest way.
2. Close it, or make it much dearer.
3. Calculate again. Another way is now the cheapest one.
4. Stop when the cheapest way costs more than the goal is worth to him, or when your money is gone.

What is the goal worth? If a list with 3,100 addresses brings him 1,500 pounds, then a cheapest way of 5,000 pounds is enough. He will go to another shop. You do not need a perfect shop. You need one that is not worth it.

## Closing an AND is easier
For an OR node, you must close **every** child. For an AND node, **one** is enough. So look at an AND way and ask: which of the steps is the cheapest one *for us* to close?

For the disk there are three: guards in the night, a better door, or encryption. Encryption costs 100 pounds and makes the last step impossible. Then he can take the disk home and use it as a coaster.

## From the tree to the real world
A tree is thinking on paper. Two things connect it with the ground:

- **Your logs.** Is somebody on one of these ways already? A visitor who opens the orders 4701, 4702, 4703 in steps of two seconds is no customer.
- **Your tests.** Try the ways yourself, on your own test system and with permission. What was estimated at 300 pounds perhaps takes you ten minutes.

And a tree is never complete. Show it to somebody who has not built it. The best new branches come from the cleaner, from the front desk, and from people who are lazy in a clever way.

## Large trees
Real trees grow quickly. Keep them readable: one goal for each tree, about three levels, short sentences. If a branch becomes a wood of its own, make it a new tree. Programs such as ADTool and AttackTree draw them, and a list with indents in a text file does it as well. Our **Attack Trees** is an invented one, and simple.

## Walkthrough
1. 20 for the orders, 300 for the search field.
2. The first line says **20**.
3. `cut -d' ' -f1 ~/logs/web.log | sort | uniq -c`: **198.51.100.61** has six orders in ten seconds.
4. Choose the goal, add `Take the disk with the copies`. Choose this one, and add the three steps.
5. All three are needed: `AND`. 700, 250 and 0.
6. Together **950**.
7. `Through a person in the office` is OR, `Take over an account by mail` is AND. 2,000, 100 and 900.
8. The first line does not change: **0**.
9. Only `Check for each order who may see it`. The cheapest way costs 300 now.
10. Add `Hand text to the database only as a parameter`: 950, and the disk is marked.
11. Add the encryption (100), the security keys (600) and the two people for an export (500). Together 1,900 pounds, and the cheapest way costs 8,000.
12. For example: "Buy the list from the company that prints our catalogues".

## Further reading
- [Bruce Schneier: Attack Trees, 1999](https://www.schneier.com/academic/archives/1999/12/attack_trees.html)
- [NCSC: Using attack trees to understand cyber security risk](https://www.ncsc.gov.uk/collection/risk-management/using-attack-trees-to-understand-cyber-security-risk)
- [OWASP: Threat Modeling Process](https://owasp.org/www-community/Threat_Modeling_Process)
