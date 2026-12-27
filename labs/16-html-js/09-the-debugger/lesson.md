# The debugger

## What you'll learn
- How to stop a page at a line, and go on step by step
- How to read variables and the way that led to this line
- Breakpoints with a condition, on errors, on events and on requests
- How to change a value while the program is stopped

## Why not only console.log?
`console.log` answers a question that you already have. The debugger shows **everything** at one moment: all variables, and how the program got there. You need not change the code. That matters for a tester, because it is not yours.

## The Sources panel
| Part | Content |
|---|---|
| Left | All files of the page, by server and folder |
| Middle | The file, with line numbers |
| Right | The buttons of the debugger, and below them Watch, Breakpoints, Scope, Call Stack |

In a narrow window these three parts are behind the tabs Page, Code and Debugger.

## Stop at a line
Click a **line number**. A blue mark appears: a **breakpoint**. When the program comes to this line, everything stops **before** the line runs. The page cannot be used, and says "Paused in debugger". The line that comes next has a yellow background.

Click the mark once more, and it is gone. Lines in which nothing can happen (empty ones, brackets, comments) take no breakpoint. Your click then goes to the next possible line.

Breakpoints stay when you reload the page. That is how you stop a script that runs while the page loads.

A programmer can also write `debugger;` into the code. If DevTools are open, the program stops there.

## Go on in steps
| Button | Key | What it does |
|---|---|---|
| Resume | F8 | Goes on until the next breakpoint |
| Step over | F10 | Runs this line. Calls in it are done in one go |
| Step into | F11 | Goes into the function that this line calls |
| Step out | Shift+F11 | Runs to the end of this function and stops in the caller |
| Step | F9 | The next statement, wherever it is |
| Deactivate breakpoints | Ctrl+F8 | Keeps them, but does not stop |

On a phone or a Mac some of these keys are taken. Use the buttons.

## What do you see when it stops?
**Scope** lists the variables, from the inside to the outside:

| | |
|---|---|
| Local | The names in this function, its parameters, and `this` |
| Block | Names between the nearest curly brackets, for example in a loop |
| Closure | Names of an outer function that this one remembers |
| Script | `let` and `const` at the top of the files |
| Global | Everything in `window` |

A name whose line has not run yet shows `<value unavailable>`.

**You can change values.** Click a value in Scope, type another one, press Enter. The program goes on with it. In the console you can use all the names as well while the page is stopped, and give them new values: `off = 3.2`. This works even for a `const`, which the program itself could not change.

**Watch** holds expressions of your own, for example `price * 2`. They are calculated again at every stop.

**Call Stack** is the way to this line. At the top is the function in which you are, below it the one that called it, and so on. Click an entry to see its line and its variables. For a page that you do not know, this is the fastest way to answer: who does that?

## Breakpoints for special cases
| You want to stop | How |
|---|---|
| Only in one round of a loop | Right-click the line number, **Add conditional breakpoint**: `typeof entry.price === 'string'` |
| Never, but write something each time | Right-click, **Add logpoint**: `entry.customer, entry.price` |
| When an error happens | Breakpoints, **Pause on uncaught exceptions** |
| When a request is sent | **XHR/fetch Breakpoints**, plus, a part of the address |
| When something is clicked, typed, sent | **Event Listener Breakpoints**, for example Mouse, `click` |

A conditional breakpoint is orange, a logpoint is pink. The last two kinds are for pages that you do not know: you know **what** happens, and look for **where** in the code.

Always finish with Resume, and take your breakpoints away. Many people have wondered why their page "hangs", and it was their own breakpoint from yesterday.

## How to hunt a mistake
1. Say exactly what is wrong: "22.00 instead of 28.80".
2. Find the place where the wrong value appears, and stop **before** it.
3. Read the values. Which one is the first that you did not expect?
4. Go back along the call stack to the place where it was made.
5. Change the value in Scope, and see whether the result is right now. Then you know the cause, and do not only believe it.

## Differences to the real tools
This debugger works with a machine of our own, so that a page inside a page can be stopped. It behaves like the one in Chrome, Edge and Firefox. It does not have: breakpoints on changes of the DOM, "restart frame", and a list of threads.

## Walkthrough
1. Press F12, choose Sources, open `js/quote.js`, click 22.
2. Press Calculate.
3. Read `freight` in Scope, Local.
4. In Call Stack, the second entry from the top.
5. Press F10 once, then read `total`. After that press Resume.
6. Set another breakpoint at 21, press Calculate, then F11.
7. Take the breakpoint at 21 away. Press Calculate. At line 22 click the value of `off` in Scope, type 3.2, Enter, Resume.
8. Right-click 38, Add conditional breakpoint. Press Total of the week, and open `entry` in Scope.
9. Right-click 38, remove the breakpoint, then Add logpoint. Press the button again, and open the Console.
10. Tick Pause on uncaught exceptions. Press Print the label.
11. Click the plus at XHR/fetch Breakpoints, type `/api/`, reload the page.
12. Open Event Listener Breakpoints, Mouse, tick `click`, press a button.
13. In the pad: `const total = (base + freight) * (1 - off / 100);`

## Further reading
- [Chrome DevTools: Debug JavaScript](https://developer.chrome.com/docs/devtools/javascript)
- [Chrome DevTools: Pause your code with breakpoints](https://developer.chrome.com/docs/devtools/javascript/breakpoints)
- [Firefox Source Docs: The JavaScript Debugger](https://firefox-source-docs.mozilla.org/devtools-user/debugger/index.html)
