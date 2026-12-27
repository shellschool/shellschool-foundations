# Draw how the data flows

## What you'll learn
- What threat modelling is: four questions
- The five shapes of a data flow diagram
- The rules that show you mistakes in a drawing
- Where trust ends, and what is out of scope

## Four questions
**Threat modelling** means: think in an orderly way about what can go wrong, before it does. Adam Shostack, who did this for years at Microsoft, put it into four questions:

1. **What are we working on?** Draw it. This is the subject of this lab.
2. **What can go wrong?** Lab 4 and 6.
3. **What are we going to do about it?** Lab 5.
4. **Did we do a good job?** Every lab, at the end.

You need no special tool. A whiteboard and a photo are enough. Tools help to keep the picture and the list of threats together. Well-known free ones are **OWASP Threat Dragon** and the **Microsoft Threat Modeling Tool**. **Soundings**, the tool of this lab, is invented and works in the same way.

## Five shapes
The usual picture is the **data flow diagram**, short **DFD**. It shows which data exists, where it goes and where it rests. It is older than the web, and has few shapes:

| Shape | Drawn as | It is | Example |
|---|---|---|---|
| Process | Circle | A program of ours that does something with data | Web shop |
| Data store | Two parallel lines | A place where data rests | A database, a file, a log |
| External entity | Rectangle | A person or a system that we do not control | Customer, Tidepay |
| Data flow | Arrow | Data that moves from one to the other | An order |
| Trust boundary | Dashed line or box | The place where trust ends | Our servers |

An external entity is also called *actor* or *interactor*. Some people draw a store as a cylinder and a process as a rounded box. That does not matter, as long as everybody at the table reads it in the same way.

### Name the data, not the action
Write **what** moves: `order`, `mail address`, `payment result`. Names such as `data` or `info` hide exactly what you want to see. Later you will ask: "What if a stranger reads this?" For `data`, nobody has an answer.

An arrow has **one direction**. A question and its answer are two arrows, because they carry different things.

## The rules
A diagram can be wrong, like a sentence with wrong grammar. If a rule is broken, then something is missing in the picture, or in the system.

| Rule | Why |
|---|---|
| Data does not go from store to store | A store cannot do anything. Some process carries the data |
| Nobody outside touches a store | A process of ours stands in between. If there is really none, you have found your first hole |
| A process has something going in and something coming out | It cannot make data out of nothing, and it is no black hole |
| A store is written **and** read | If nobody reads it, why do we keep it? Exception: logs, mark them |
| No flows between two external entities | It may happen, but it is not our system |
| Everything has a name, and each name exists once | Otherwise two people talk about different things |

`Check the diagram` tests these rules. It cannot test whether the picture is **true**. For that, show it to the people who run the system.

## Where trust ends
A **trust boundary** is a line between parts that do not trust each other in the same way. On one side you decide what happens. On the other side, somebody else does.

Good places to look for one:

- between the internet and your servers
- between the office network and the server room
- between your company and a supplier
- between what a normal user and an administrator may do
- between the phone in somebody's pocket and your service

The boundary itself protects nothing. It tells you **where to look**: at every arrow that crosses it. There, data comes from somebody whom you do not fully trust, or goes to somebody. Most threats that matter are found on these arrows and right behind them.

For each arrow that crosses, ask two things at once: does it go over a **public network**, and is it **encrypted on the way**? In Soundings, these are two boxes to tick.

## Large and small pictures
Draw the whole system on one page first, with your system as one or two circles. This is the **context diagram** or **level 0**. If a circle is too crowded, make a picture of its own for it: **level 1**. Stop when you can answer the four questions. A picture that nobody can take in at one glance does not help anybody. About ten elements are a good size.

## Out of scope
You cannot look at everything. What belongs to somebody else, or what you leave out for now, gets marked as **out of scope**, with the reason in one sentence: "Tidepay runs it, and the contract says how they protect it." Then everybody can see that it was a decision and not a gap.

Take care: out of scope is Tidepay. The **arrows** between Tidepay and you are not. They are your business.

## The window
- Press a shape in the bar to add it, then type its name on the right.
- For an arrow, choose the element where it begins. Then use `New flow from here`. Or press `Data flow` and choose first the start and then the end.
- Drag elements with the mouse or the finger. With the keyboard: Tab, Enter, arrow keys, Delete.
- For a boundary: add it, name it, and pull it by the green corner. Or choose an element, and put it in with the field `Inside the boundary`.
- `Undo` or Ctrl+Z takes back the last step.

The drawing is saved in a text file, like the real tools do it. So it can live beside the code, in Git.

## Walkthrough
1. Two shapes have only a line above and below: `Orders` and `Order copies`. **2** stores.
2. The list has **4** remarks.
3. Delete the arrow from `Orders` to `Customer`. Draw `Orders` to `Web shop`, and `Web shop` to `Customer`.
4. Delete the arrow between the stores. Add the process `Nightly copy` with three arrows.
5. Draw `Mail sender` to `Customer`, and rename `data` to `mail address and order number`.
6. `Tidepay` is an external entity. Two arrows: payment request and result.
7. Process `Warehouse screen`, external entity `Warehouse team`, two arrows.
8. `Check the diagram`: no remark.
9. Boundary `Our servers` around the four processes and the two stores.
10. Boundary `Office network` around the warehouse team.
11. Tick two boxes for each of the four arrows.
12. Tick `Out of scope` for Tidepay, with a reason.
13. In the report: **Mail sender > Customer** is not encrypted.

## Further reading
- [Adam Shostack: The Four Question Framework](https://shostack.org/files/papers/The_Four_Question_Framework.pdf)
- [Threat Modeling Manifesto](https://threatmodelingmanifesto.org/)
- [OWASP Cheat Sheet: Threat Modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
