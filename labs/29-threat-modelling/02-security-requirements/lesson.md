# Requirements and abuse stories

## What you'll learn
- What a requirement is, and why "secure" is none
- How to write an abuse story
- Where good security requirements come from
- How to see that something was forgotten

## A list that everybody works from
A team keeps all its work in one list, the **backlog**. Each line is an **item** with a number. Real tools for this are Jira, Azure Boards, GitHub Issues and many others. The most common item is the **user story**. It has always the same shape:

> As a **customer**, I want to **open an order by its number** so that **I see where the parcel is**.

Who, what, why. Below it stand the **acceptance criteria**: what somebody can try to see that the story is finished.

A story tells what the software shall do. It never tells what must *not* happen. So it is no surprise that nobody builds it.

## A wish is not a requirement
"The shop must be secure." Nora cannot build this, and nobody can test it. A **security requirement** is one sentence that is either fulfilled or not.

| Wish | Requirement |
|---|---|
| Use a good encryption | Every connection must use TLS 1.2 or newer |
| Store passwords safely | The shop must store passwords only as a hash made with Argon2id |
| Sessions must not be too long | The shop must end a session that has not been used for 30 minutes |

Five rules for the sentence:

1. It contains **must**. "Should" and "could" are wishes.
2. It says **who or what** must do **which thing**.
3. It has a number or a name instead of a word like *good, safe, strong, fast, appropriate*.
4. **One** requirement for each sentence.
5. Somebody can **test** it. Write down how. If you cannot think of a test, the sentence is not finished.

The Backlog of this lab has a careful reader who looks at your sentence while you write. He knows words, not meaning. Whether the sentence makes sense is up to you.

## The story of somebody who means harm
Now turn the user story round. Who would like to use this for something else?

> As a **thief**, I want to **try a million passwords from a stolen list** so that **I get into the accounts of others**.

This is an **abuse story**. In older books it is called an *abuse case* or *misuse case*. It is no guide for an attack. It says in one sentence what somebody wants, and the team works on it until he does not get it.

Take these people through every story:

| Who | What he may want |
|---|---|
| A stranger | Get in, or stop everything |
| A curious customer | See what belongs to others |
| A dishonest customer | Pay less, get money back twice |
| An employee with a grudge | Take data along, hide something |
| A tired employee | Nothing bad, he clicks on the wrong button |

And look at three places in each story:

- **Every number in an address.** `/orders/4711`. What about 4712?
- **Every amount of money.** Can it be negative? Who decides? Who sees it?
- **Everything that comes from outside**, above all files. How large, which kind, and who opens it?

## Every bad idea gets an answer
An abuse story without an answer is only a bad dream. For each one, write at least one requirement and **link** them. The chain is then:

```
CH-101  Sign in                    the story
  CH-108  Guess the password         what somebody does with it
    CH-110  At most 5 wrong tries      what we build against it
```

This is called **traceability**. When Nora asks in a year why this rule exists, the chain gives the answer. And you can read it in the other direction: a story without an abuse story is a story that nobody has thought about.

Good answers for this shop:

| Abuse story | A requirement |
|---|---|
| Try a million passwords | After 5 wrong passwords, the shop must refuse this account for 15 minutes |
| Open the orders of others | The server must check for each order that it belongs to the customer who is signed in |
| An employee sends money to himself | The shop must send money back only to the card with which the order was paid |
| | An amount of more than £100 must be confirmed by a second person |
| Upload a program instead of a photo | The shop must refuse every file that is not a JPEG or PNG of at most 5 MB |

A lock for an account has a price: somebody can lock out others on purpose. Many shops slow down the tries, or ask for a second factor. Such side effects belong into the talk with the team.

## You do not have to invent everything
Requirements come from four places:

1. **Your abuse stories.** Nobody else knows your shop.
2. **Catalogues.** The best known one for websites is the **OWASP ASVS**, the Application Security Verification Standard. Version 5.0 is from May 2025. It has three levels: level 1 is for everybody, level 3 for a bank or a hospital. For mobile apps there is the **MASVS**. The small catalogue of this lab has the same shape.
3. **Contracts and laws.** Customers, payment services and data protection demand things with deadlines. Module 19 tells about privacy.
4. **Your own past.** Every incident gives you one requirement for free.

How to store passwords and how to stop these attacks in code is the subject of the modules about cryptography and the OWASP Top 10. Here you decide *that* it must be done.

## Into the sprint, together
A story and its security requirement go into the same sprint. If the story goes first and the protection "later", the shop runs without protection, and later never comes. Many teams write the requirement directly into the acceptance criteria of the story. Then the story cannot be finished without it.

## Walkthrough
1. **CH-109** has a number and a test. The other two are wishes.
2. CH-106: "Every connection must use TLS 1.2 or newer." Test: try to connect with TLS 1.1.
3. CH-107: "The shop must store passwords only as a hash made with Argon2id."
4. New item, kind `Security requirement`, linked to CH-108: "The shop must refuse an account for 15 minutes after 5 wrong passwords."
5. `grep ',1,sign-in,' ~/sources/catalogue.csv` shows **3** lines.
6. Paragraph 4.3 of the contract: **24** hours.
7. New item, kind `Abuse story`, linked to CH-102: "As a curious customer, I want to change the number in the address so that I see the orders of others."
8. A requirement, linked to your abuse story: "The server must check for each order that it belongs to the customer who is signed in."
9. The same for the money: an employee who pays himself, and money only to the original card.
10. The same for the photos: a program instead of a picture, and only JPEG or PNG up to 5 MB.
11. No abuse story is linked to **CH-103**.
12. Open `See an order` and its requirement, and press `Put into the sprint` for both.

## Further reading
- [OWASP Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/)
- [OWASP Cheat Sheet: Abuse Case](https://cheatsheetseries.owasp.org/cheatsheets/Abuse_Case_Cheat_Sheet.html)
- [NIST SP 800-63B, about passwords and sign-in](https://pages.nist.gov/800-63-4/sp800-63b.html)
