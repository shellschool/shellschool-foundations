# The debugger

The best tool in DevTools, and the one that most people never open. You stop a running page at any line, look into every variable, go on step by step, and change a value while the page holds its breath. Then the mistakes find themselves.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/16-html-js/09-the-debugger) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Stop and look

### 1. Panel **Sources**, file `quote.js`: click the number of line **22** and set a breakpoint

You want to see the values before they are mixed together. Line 22 calculates the total, so stop there.

- Click the number 22 itself, not the text next to it.
- A blue mark appears.

### 2. Press **Calculate** in the page. The program stops at your line

The submit listener calls `price`, and `price` comes to line 22. The page freezes, and the line has a yellow background. It has not run yet.

- If the page is small, close nothing: scroll in it, or pull the edge of the DevTools down.

### 3. On the right, open **Scope**, Local. Which value has `freight`?

Here are all the names of the function with their values. No guessing any more. Compare them with what you expect for 40 kg and a rate of 0.5.

- On the right, below Scope, stands Local with `base`, `freight`, `off` and the parameters.
- The page must be stopped. If it is not, press Calculate again.

**Answer:** `20`

### 4. **Call Stack**: from which line of `quote.js` was `price` called?

A function does not know who called it. The call stack does. In a strange page this list is worth more than the code itself.

- Below Scope stands Call Stack. The top entry is `price`, the place where you are.
- The entry below it is the caller. Its line stands at the right.

**Answer:** `30`

### 5. Go on by one line with **Step over** (F10), and read `total`. Which value does it get, before it goes back to the page?

Step over runs exactly this line. Now `total` has a value, and it is the wrong one. The mistake is on this line or above it.

- Press the button with the arrow over a dot, or F10.
- Then read `total` in Scope.

**Answer:** `22`

## Change the running program

### 6. Now look into `discount`. Stop at line 21, press Calculate again, and use **Step into** (F11)

12 plus 20 is 32. So the 10 must be the problem. Where does it come from? Follow the call into the function.

- At line 21 press **Step into** (the arrow down to a dot, or F11).
- You land in line 11.

### 7. Change the running program: while it is stopped at line 22, set `off` to `3.2`, and press Resume. The page must say 28.80

10 percent of 32 pounds are 3.20. Try it out before you repair anything: give the program the right value, and see whether the page is happy.

- Or type `off = 3.2` in the console.
- Then press Resume.

## Breakpoints for special cases

### 8. **Total of the week** shows nonsense. Set a **conditional** breakpoint at line 38 that stops only when the price is a text: `typeof entry.price === 'string'`. Which customer is it?

40, 65, 30 and 25 should make 160. The page joins a text somewhere. You could step through each round. Or you tell the debugger what you are looking for.

- Right-click the number 38 and choose **Add conditional breakpoint**. On a phone, hold the number for a moment.
- `typeof entry.price === 'string'`. Then press **Total of the week**.

**Answer:** `Oak Boats`

### 9. Do it again without stopping: a **logpoint** at line 38 that writes `entry.customer, entry.price` into the console

A logpoint is a `console.log` without touching the code. The page does not stop. It tells you what goes by.

- Write `entry.customer, entry.price`.
- Resume if the page is stopped, and press **Total of the week**.

### 10. **Print the label** does nothing. Tick **Pause on uncaught exceptions**, and press it again. In which line does the program fall over?

The console shows the error, but afterwards everything is gone. With this option the program stops in the moment of the fall, with all its values.

- The option stands below **Breakpoints** on the right.
- Press **Print the label**. The yellow line is the place.

**Answer:** `46`

### 11. The page tells the server about you when it loads. Add an **XHR/fetch Breakpoint** for `/api/`, and reload. It must stop there

You know what happens: a request goes out. You want to know which line sends it. Stop on the address, and read the call stack.

- Then reload the page with the round arrow.
- If it is stopped somewhere else, press Resume.

### 12. You do not know the code behind a button? Tick `click` in the **Event Listener Breakpoints**, and press any button of the page

This is the way into any page: tick `click`, press the button that interests you, and you stand in the first line of its code.

- Press **Total of the week** or **Print the label** in the page.

### 13. You have seen the mistake: `off` is a percent, and the program takes away pounds. Repair `price` in the Script Pad

You know the cause, because you have tried it. Now the repair in the code. `discount` gives a percent, so the total must be reduced by this part.

- `const total = (base + freight) * (1 - off / 100);`
