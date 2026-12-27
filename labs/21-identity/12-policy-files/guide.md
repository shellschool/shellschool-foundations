# One line too much
## log > In the archive
The archive writes down who wanted what, what the answer was, and which rule gave it. That is a good log. Nobody had read it.
? Each line is a JSON object. `jq` can choose lines with `select`.
? `jq -c 'select(.resource == "wages-nov")' /var/log/papers/decisions.log`
? Two people: jason from finance, and **tyler**, a trainee in the customs office.
~ ans jason: He works in finance, so this is his job. Look at the other name.
~ cmd /^cat .*decisions/: You see all lines. `jq` or `grep wages-nov` shows only the ones that you need.
## ask > Test before you use it
You do not need the archive to find out what the rules say. The program takes the same two files and gives the same answer. With `-v` it also tells you why.
? The command `cedar authorize` needs the rules, the entities, and the three parts of the request.
? `cedar authorize -v --policies policies.cedar --entities entities.json --principal 'User::"tyler"' --action 'Action::"delete"' --resource 'Doc::"wages-nov"'`
? ALLOW, because of **policy1**. They are counted from 0, so it is the second rule in the file.
~ ans policy0: This rule is only for the public folder. Did you ask for `wages-nov` and `delete`?
~ ans allow: This is the decision. With `-v` you also see which policy it was.
~ cmd /--principal User::/: The shell eats the double quotes. Put single quotes around it: `'User::"tyler"'`.
## default > Three laws
"Only for the test on Tuesday." The test is long over. This one line made all others useless. Take it out, and see how much a missing rule does: from now on, nothing is allowed that nobody has allowed.
? `nano policies.cedar`. The last rule has no condition and no names.
? Delete `permit(principal, action, resource);` and the comment above it.
? `sed -i '/only for the test/d; /^permit(principal, action, resource);/d' policies.cedar`
! sed -i '/only for the test/d; /^permit(principal, action, resource);/d' policies.cedar
~ if policy(/srv/papers/policies.cedar, tyler, read, tide-plan, deny): Now even the tide plan is closed. The first rule, for the public folder, must stay.
~ if !policy(/srv/papers/policies.cedar, tyler, read, tide-plan, allow): The file cannot be read any more. `cedar check-parse --policies policies.cedar` shows where.
# Jobs and departments
## draft > Test before you use it
Owen has the right idea, and one letter is missing. The archive would refuse everything with such a file. So let the program read it first. It points at the place with a small arrow.
? `cedar check-parse --policies draft.cedar`
? The numbers in the brackets are line and column.
? The mistake is in line **7**.
~ ans 25: This is the column. The line is the number before the colon.
~ ans 1: Count all lines, also the comment. The program tells you: `[7:...]`.
## dept > Who, what, on what
The first half of the rule is about the job: clerks. The second half compares two facts, one of the person and one of the paper. So you need no list of people, and no list of papers.
? In Cedar, a comparison has two equal signs. Look at the last line of the draft.
? `sed -i 's/dept = resource/dept == resource/' draft.cedar`, then `cat draft.cedar >> policies.cedar`
? Check it with `cedar check-parse --policies policies.cedar`, and test it for lily and for tyler.
! sed -i 's/dept = resource/dept == resource/' draft.cedar
! cat draft.cedar >> policies.cedar
! cedar check-parse --policies policies.cedar
~ if policy(/srv/papers/policies.cedar, tyler, read, offer-17, allow): Tyler is a trainee and must not read it yet. Is the role in the rule?
~ if has(/srv/papers/draft.cedar, /dept == resource/): The draft is right. Now add it to `policies.cedar`: `cat draft.cedar >> policies.cedar`
~ cmd /cat draft.cedar > policies/: One `>` replaces the whole file, and the first rule is gone. Use `>>`.
## real > In the archive
The archive has read the new file already, nothing has to be restarted. Test both halves: what must work, and what must not.
? `curl -u name:password` and the address.
? `curl -u lily:Tide-Table-88 https://papers.harbourline.lab/papers/offer-17`
? The same with `invoice-88`. This paper belongs to the office, and Lily works in the customs office.
! curl -s -u lily:Tide-Table-88 https://papers.harbourline.lab/papers/offer-17
! curl -s -u lily:Tide-Table-88 https://papers.harbourline.lab/papers/invoice-88
~ if sentLike(/GET https:\/\/papers\S+ 500/): The archive cannot read the rules, so it refuses everything. `cedar check-parse --policies policies.cedar`
~ if sentLike(/GET https:\/\/papers\S+ 401/): Name or password is wrong. They are in `~/people.txt`.
~ prog curl
## edit > Who, what, on what
"Owner" is no role. It is a relation between one person and one paper. That is something that roles alone cannot say. And a paper that is approved must not change any more.
? You need two facts: `resource.owner == principal`, and `resource.status == "draft"`.
? Both must be true, so connect them with `&&`.
? `permit(principal, action == Action::"edit", resource) when { resource.owner == principal && resource.status == "draft" };`
! echo 'permit(principal, action == Action::"edit", resource) when { resource.owner == principal && resource.status == "draft" };' >> policies.cedar
~ if policy(/srv/papers/policies.cedar, lily, edit, offer-18, allow): Offer 18 is approved, and Lily can still change it. The status is missing in your rule.
~ if policy(/srv/papers/policies.cedar, mary, edit, offer-17, allow): Mary can change the paper of Lily. Compare the owner with the principal.
~ if !policy(/srv/papers/policies.cedar, lily, read, offer-17, allow): The file cannot be read, or an older rule is gone. `cedar check-parse --policies policies.cedar`
## approve > Rules of this lab
Money needs four eyes. Martin may say yes to the offer of Lily. He may not say yes to his own gangway. Nobody means that he is dishonest. The rule protects him, too.
? The role is `manager`, the action is `approve`. The amount belongs into `when`, the owner into `unless`.
? `when { resource.amount <= 5000 } unless { resource.owner == principal }`
? `permit(principal in Role::"manager", action == Action::"approve", resource) when { resource.amount <= 5000 } unless { resource.owner == principal };`
! echo 'permit(principal in Role::"manager", action == Action::"approve", resource) when { resource.amount <= 5000 } unless { resource.owner == principal };' >> policies.cedar
~ if policy(/srv/papers/policies.cedar, martin, approve, offer-21, allow): Offer 21 belongs to Martin himself. The `unless` is missing.
~ if policy(/srv/papers/policies.cedar, martin, approve, invoice-88, allow): Invoice 88 is 8400 pounds. The limit is missing.
~ if !policy(/srv/papers/policies.cedar, lily, read, offer-17, allow): The file cannot be read, or an older rule is gone. `cedar check-parse --policies policies.cedar`
# Never
## admin > Who, what, on what
An administrator cleans up the archive, so she needs two actions for all papers. She does not need to change or approve anything. Even an admin gets a list, and not a star.
? The role is `admin`. For several actions there is `action in [ ... ]`.
? `action in [Action::"read", Action::"delete"]`
? `permit(principal in Role::"admin", action in [Action::"read", Action::"delete"], resource);`
! echo 'permit(principal in Role::"admin", action in [Action::"read", Action::"delete"], resource);' >> policies.cedar
~ if policy(/srv/papers/policies.cedar, paige, edit, offer-17, allow): She can also edit now. Name the two actions, instead of the bare word `action`.
~ if !policy(/srv/papers/policies.cedar, lily, read, offer-17, allow): The file cannot be read, or an older rule is gone. `cedar check-parse --policies policies.cedar`
## secret > Three laws
You could write "except secrets" into every rule. Somebody would forget it in the next one. A `forbid` stands above all of them, also above those that somebody writes next year.
? `forbid` for everybody and every action, `when` the paper is secret, `unless` the person belongs to finance.
? `resource.secret` is true or false already. You do not have to compare it.
? `forbid(principal, action, resource) when { resource.secret } unless { principal.dept == "finance" };`
! echo 'forbid(principal, action, resource) when { resource.secret } unless { principal.dept == "finance" };' >> policies.cedar
~ if policy(/srv/papers/policies.cedar, jason, read, wages-nov, deny): Jason works in finance, and he must be able to read the wages. Look at the `unless`.
~ if policy(/srv/papers/policies.cedar, paige, read, invoice-88, deny): Now Paige cannot read normal papers any more. The rule must only be for secret ones: `when { resource.secret }`.
## hours > Three laws
Nobody deletes papers at eleven in the evening, except by mistake or with bad intentions. The archive tells the rules what time it is. In your test, the two small files do that.
? `forbid` for the action `delete`, `unless` the hour is between 8 and 18.
? `context.hour >= 8 && context.hour < 18`. At 18 o'clock sharp it is over.
? `forbid(principal, action == Action::"delete", resource) unless { context.hour >= 8 && context.hour < 18 };`. Test it with `--context night.json`.
! echo 'forbid(principal, action == Action::"delete", resource) unless { context.hour >= 8 && context.hour < 18 };' >> policies.cedar
! cedar authorize --policies policies.cedar --entities entities.json --principal 'User::"paige"' --action 'Action::"delete"' --resource 'Doc::"offer-17"' --context night.json
~ if policy(/srv/papers/policies.cedar, paige, read, offer-17, deny, {"hour": 23}): Now reading is forbidden at night, too. The rule is only for `Action::"delete"`.
~ if policy(/srv/papers/policies.cedar, paige, delete, offer-17, allow, {"hour": 18}): At 18 o'clock it must be over: `< 18`, not `<= 18`.
~ if policy(/srv/papers/policies.cedar, paige, delete, offer-17, deny, {"hour": 9}): It is forbidden in the morning, too. Did you write `when` in the place of `unless`?
## missing > Three laws
A new program asks the rules and forgets to send the time. Cedar says honestly: this rule has an error, I leave it out. And then the permit of the admin is all that is left. The strictest rule of the file has gone, exactly when something went wrong.
? Ask for paige, delete, offer-17, without `--context`. Read the line below the decision.
? Ask first whether the hour is there: `context has hour && ...`
? `sed -i 's/unless { context.hour >= 8/unless { context has hour \&\& context.hour >= 8/' policies.cedar`, then ask again.
! sed -i 's/unless { context.hour >= 8/unless { context has hour \&\& context.hour >= 8/' policies.cedar
! cedar authorize --policies policies.cedar --entities entities.json --principal 'User::"paige"' --action 'Action::"delete"' --resource 'Doc::"offer-17"'
~ if policy(/srv/papers/policies.cedar, paige, delete, offer-17, allow): Without a time, deleting is allowed. The rule drops out, because `hour` is missing. Put `context has hour &&` in front.
~ if policy(/srv/papers/policies.cedar, paige, delete, offer-17, deny): The rule holds. Ask once with `cedar authorize`, without `--context`, to see it.
## grow > Who, what, on what
This is what all the work was for. A new job, one word in one file, and everything is right at once. The rules do not know Tyler, they know clerks.
? The people stand in `entities.json`, each on a line of its own.
? In the line of `tyler`, `trainee` becomes `clerk`.
? `sed -i '/"tyler"/s/trainee/clerk/' entities.json`, then test it.
! sed -i '/"tyler"/s/trainee/clerk/' entities.json
! curl -s -u tyler:Gangway-Blue-6 https://papers.harbourline.lab/papers/offer-17
~ if has(/srv/papers/policies.cedar, /tyler/): You have written a rule for Tyler. It works, but tomorrow somebody else gets a new job. Change his role in `entities.json` instead.
~ if !policy(/srv/papers/policies.cedar, lily, read, offer-17, allow): Something is broken. Is `entities.json` still correct JSON? `jq . entities.json` tells you.
