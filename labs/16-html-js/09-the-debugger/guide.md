# Stop and look
## stop > Stop at a line
You want to see the values before they are mixed together. Line 22 calculates the total, so stop there.
? Open DevTools, Sources. In the list of files on the left open `js`, then `quote.js`.
? Click the number 22 itself, not the text next to it. A blue mark appears.
~ if src.file == quote.js: The file is open. Now click the number 22 at the left edge.
~ if dbg.stops >= 1: There is a breakpoint, but at another line. Click it to take it away, and click 22.
## pause > Stop at a line
The submit listener calls `price`, and `price` comes to line 22. The page freezes, and the line has a yellow background. It has not run yet.
? The values in the form can stay as they are. Press **Calculate** in the page above.
? If the page is small, close nothing: scroll in it, or pull the edge of the DevTools down.
~ if dbg.stop: The breakpoint is set. Now press **Calculate** in the page.
## scope > What do you see when it stops?
Here are all the names of the function with their values. No guessing any more. Compare them with what you expect for 40 kg and a rate of 0.5.
? On the right, below Scope, stands Local with `base`, `freight`, `off` and the parameters.
? The page must be stopped. If it is not, press Calculate again.
? `freight` is **20**.
~ ans 12: That is `base`. Look one line further.
~ ans 40: That is `kg`. The task asks for `freight`.
## stack > What do you see when it stops?
A function does not know who called it. The call stack does. In a strange page this list is worth more than the code itself.
? Below Scope stands Call Stack. The top entry is `price`, the place where you are.
? The entry below it is the caller. Its line stands at the right.
? It is line **30**.
~ ans 22: That is where you are now. The caller is the entry below.
~ ans 26: That is where the listener begins. The call itself stands a few lines below.
## over > Go on in steps
Step over runs exactly this line. Now `total` has a value, and it is the wrong one. The mistake is on this line or above it.
? Press the button with the arrow over a dot, or F10.
? Then read `total` in Scope.
? It is **22**, and Martin expects 28.80.
~ ans 28.80: That is what it should be. Read what Scope shows after one step.
~ ans 32: That would be the total without a discount. Press Step over once, and read `total`.
# Change the running program
## into > Go on in steps
12 plus 20 is 32. So the 10 must be the problem. Where does it come from? Follow the call into the function.
? Press Resume first. Set a breakpoint at line 21, and press Calculate.
? At line 21 press **Step into** (the arrow down to a dot, or F11). You land in line 11.
~ if dbg.over: Step over ran the call in one go. For the way inside, use Step into.
~ if dbg.paused == breakpoint: You are stopped. If this is line 21, press Step into.
## change > What do you see when it stops?
10 percent of 32 pounds are 3.20. Try it out before you repair anything: give the program the right value, and see whether the page is happy.
? Take the breakpoint at 21 away, and let the program run to line 22. In Scope click the 10 behind `off`, type `3.2` and press Enter.
? Or type `off = 3.2` in the console. Then press Resume.
~ if dbg.set == off: The value has been changed. Press Resume, and read the result in the page. If it is not 28.80, do it again at line 22 with 3.2.
~ if dbg.set == total: Good idea, but the task is about `off`. Do it again at line 22.
# Breakpoints for special cases
## cond > Breakpoints for special cases
40, 65, 30 and 25 should make 160. The page joins a text somewhere. You could step through each round. Or you tell the debugger what you are looking for.
? Right-click the number 38 and choose **Add conditional breakpoint**. On a phone, hold the number for a moment.
? `typeof entry.price === 'string'`. Then press **Total of the week**.
? Open `entry` in Scope. The customer is **Oak Boats**.
~ ans Quay Wine: Is that the first round? Then the breakpoint has no condition. The one with the text is another customer.
~ ans Mill and Sons: The price of this one is a number, without quotes. Look for the text.
## log > Breakpoints for special cases
A logpoint is a `console.log` without touching the code. The page does not stop. It tells you what goes by.
? Right-click 38 once more. If the conditional breakpoint is still there, choose Edit logpoint or remove it first.
? Write `entry.customer, entry.price`. Resume if the page is stopped, and press **Total of the week**.
~ if dbg.log: The logpoint is set. Press **Total of the week**. If the page is stopped, press Resume first.
## error > Breakpoints for special cases
The console shows the error, but afterwards everything is gone. With this option the program stops in the moment of the fall, with all its values.
? The option stands below **Breakpoints** on the right.
? Press **Print the label**. The yellow line is the place.
? It is line **46**: `order.address` does not exist, so it has no `town`.
~ ans 51: This line called the function. The error happened further inside. Look at the yellow line.
~ ans 45: This line still worked. The next one did not.
## fetch > Breakpoints for special cases
You know what happens: a request goes out. You want to know which line sends it. Stop on the address, and read the call stack.
? Open **XHR/fetch Breakpoints** and click the plus. A part of the address is enough: `/api/`.
? Then reload the page with the round arrow. If it is stopped somewhere else, press Resume.
~ if dbg.fetch: The breakpoint is there. Reload the page, because the request is only sent while it loads.
## event > Breakpoints for special cases
This is the way into any page: tick `click`, press the button that interests you, and you stand in the first line of its code.
? Open **Event Listener Breakpoints**, then Mouse, and tick `click`.
? Press **Total of the week** or **Print the label** in the page.
~ if dbg.events: The event is ticked. Press a button of the page now. If the page is stopped, press Resume first.
## repair > How to hunt a mistake
You know the cause, because you have tried it. Now the repair in the code. `discount` gives a percent, so the total must be reduced by this part.
? 10 percent off means: take 90 percent of it. As a factor: `1 - off / 100`.
? `const total = (base + freight) * (1 - off / 100);`
~ if pad.said ~ /^30\.00$/: You take the percent from the freight only. It counts for base and freight together. Use brackets.
~ if pad.said ~ /^22\.00$/: This is still the old result. `off` is a percent, not pounds.
