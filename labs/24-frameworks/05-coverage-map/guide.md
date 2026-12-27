# Their sheet
## threat > Layers
The harbour association has done good work: it read the reports of four members and coloured every way of attack that was used. Put this sheet on the map first. It answers the question what you have to expect.
? The Coverage Map is open on a new tab. There are three panels.
? Open the panel `Open Existing Layer`.
? Press `Open` beside `~/layers/carriers.json`.
~ if chart.new: This is an empty layer. Press the plus beside the tabs, and open the file of the association.
## many > The file behind it
The coloured fields are spread over the whole matrix, and some of them are hidden below their parents. You could search for them with your eyes. But behind the picture is a file, and a file can be counted.
? The list in the file is called `techniques`.
? `jq '.techniques | length' ~/layers/carriers.json`
? There are **18**.
~ ans 9: You have counted the visible fields only. Some sub-techniques are folded in. Count in the file.
~ prog jq
## who > Scores and colours
A colour says yes or no. The comment says why. The association has written into each field how many members met this way of attack. T1105 stands for loading a tool from outside. Fields with a comment have a yellow underline.
? T1105 is called Ingress Tool Transfer. It stands in the column Command and Control.
? Hold the mouse over it, or ask the file: `jq '.techniques[] | select(.techniqueID == "T1105")' ~/layers/carriers.json`
? **3** of 4 members.
~ prog jq
# Our sheet
## mine > Layers
Now the other side: what would you notice yourselves? For this you make a second sheet. Its name matters, because soon there will be several of them open, and nobody remembers what "layer1" was.
? Press the plus beside the tabs, then `Create New Layer`, then `Enterprise`.
? The first button of the layer controls, `Layer settings`, has the name.
? Write `ours` into the field `Layer name`, and leave it with Tab or Enter.
~ if chart.new: The layer is there. Now its name: `Layer settings`, the first button in the group layer controls.
## score > Scores and colours
Martin has written down eight alarms, each with its number. Select all eight, then give them the score 1 together. The search is the quickest way, because you do not have to look for the fields in the matrix.
? `cat ~/alarms/README` shows the eight numbers.
? `Search & Multiselect` is the first button on the left. Write a number, open the list `Techniques`, and press `select`. Then the next number.
? When eight fields are selected, press `Scoring` in the group technique controls, write 1, and press `Apply`.
~ if chart.name == carriers || chart.name ~ /Attacks/: You are on the sheet of the association. Change to the tab `ours`.
~ if chart.sel >= 1 && chart.scored == 0: They are selected. Now the score: button `Scoring`, then 1.
~ if chart.scored >= 1: Some are missing, or one is too many. Compare with the eight numbers in the README.
## range > Scores and colours
Your fields look red, as if something were wrong. The reason: a new layer expects scores from 0 to 100, and 1 is very near to 0. Tell the map what your numbers mean.
? The button `Color setup` is in the group layer controls.
? `Low value` stays 0. `High value` becomes 1.
? Write 1 into `High value` and leave the field with Tab.
~ if chart.max == 100: The high value is still 100.
## limit > What a field does not say
Read the README once more. One alarm does not work everywhere. If you say nothing, your map tells a lie, although every single field is right. A comment is enough to repair it.
? Which line in the README has capital letters?
? Select only T1021.001: first deselect all, then search for it. It is a sub-technique of Remote Services.
? Press `Comment` in the group technique controls, write "only on the servers", and press `Apply`.
~ if noteLike(T1021.001, /./): There is a comment. Write also that the alarm works only on the servers.
## save > The file behind it
Save your sheet, so that others can use it. Then look into the file. It remembers with which version of ATT&CK it was made. This one line saves somebody a lot of trouble in two years.
? The button `Download layer as JSON` is in the group layer controls.
? `jq .versions ~/layers/ours.json`
? The entry `attack` says **20**.
~ ans 5.3.2: This is the version of the program. Look at `attack`.
~ ans 4.5: This is the version of the file format. Look at `attack`.
~ prog jq
# One over the other
## gaps > Two layers make a third one
Now put both sheets over each other. You want to see what remains when you take away everything that you notice. Look at the letters in the tabs: the sheet of the association is probably a, yours is b.
? Press the plus, and open the panel `Create Layer from Other Layers`.
? You need: seen, and not noticed. In the lesson there is a table with expressions.
? Name `gaps`, score expression `a and not b`, then `Create`. If your letters are different, use yours.
~ if chart.expr ~ /^b/: Now it is the other way round: alarms without an attacker. Change the letters.
~ if chart.name == gaps: The name is right, but the fields are not. Which letter belongs to which layer?
## jq > The file behind it
How large is the hole? For the answer to Northgate you need a number. Watch out: the new layer also has entries with the score 0, for everything that you notice already.
? Save the layer `gaps` first.
? `jq '[.techniques[] | select(.score == 1)] | length' ~/layers/gaps.json`
? **12** of the 18 ways would not be noticed today.
~ ans 20: These are all entries, also those with the score 0. Use `select(.score == 1)`.
~ ans 18: This is the number of ways on the sheet of the association. Count the entries with the score 1 in gaps.json.
~ ans 6: These are the ones that you notice.
~ prog jq
## old > The file behind it
Martin made a sheet a year ago with his wishes. When you open it, the program complains: one number does not exist any more. The wish behind it is still a good one, so find its new number.
? Open `martin-2025.json` and read the message. Or compare the file with ATT&CK yourself.
? The missing number is T1070.001. Search for it in the Technique Library.
? Clear Windows Event Logs is **T1685.005** today.
~ ans T1070.001: This is the old number. The library names the new one.
~ ans T1685: This is the family, Disable or Modify Tools. Which of its sub-techniques?
# What we say about it
## next > Two layers make a third one
Twelve gaps, and money for one thing. The map does not decide for you, but it asks the right question: which data would make most of these ways visible? And before you show the map to anybody, think about what one coloured field promises.
? Open `Decisions`. The first entry has two tabs: the gaps and the offers.
? Count in the table of offers how many of the twelve numbers each source helps with.
? Starts of programs on all laptops, with the command line. And for the last entry: a comment in the field, or a lower score.
~ if case.next == ok: The source is right. Now the last entry: one field, one alarm.
~ if case.green == ok: Good. Now the first entry: which source helps with the most gaps?
## letter > What a field does not say
Four drafts lie on the table. One promises everything, one says nothing, one uses a number in a wrong way, and one is honest. The security team of Northgate reads such letters every week. They know the difference.
? Which draft has a number, a basis, a limit and a date?
? 6 of 18 is a third. But a third of what?
? Send `Draft B`.
~ if case.letter == open: Not this one. Imagine you are Northgate: would you believe it, and could you work with it?
