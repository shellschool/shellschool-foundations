# Decide, and write it down

## What you'll learn
- The four ways to treat a risk, and when each of them is right
- What is left afterwards, and who has to agree
- To estimate a loss for each year
- What RTO and RPO mean, and how to check them

## The register
A **risk register** is a list of all known risks. It is the memory of the company. Each line says:

| Field | Question |
|---|---|
| Description | What could happen, to what, and why? |
| Likelihood, impact, score | How bad is it today? |
| Treatment | What do we do about it? |
| Residual risk | What is left afterwards? |
| Owner | Who decides, and who answers for it? |
| Date | When do we look at it again? |

You know the first half from the lab "What could go wrong?". Now comes the second half.

Every company has a limit for how much risk it wants to carry. This is called the **risk appetite**. At Harbourline the limit is 8 points. Whatever is above it needs a treatment.

## Four ways to treat a risk

| Way | Meaning | Good when |
|---|---|---|
| **Reduce** (modify, mitigate) | A control makes it less likely or less bad | The usual way. There is a control that is cheaper than the damage |
| **Avoid** | You stop doing the thing that causes it | Nobody needs it any more, or it is not worth it |
| **Share** (transfer) | Somebody else carries a part, by insurance or contract | It is rare, and the bill alone would kill you |
| **Accept** (retain) | You live with it, on purpose | It is small, or every treatment costs more than the damage |

The words in brackets are used by different standards. ISO/IEC 27005 speaks of modification, retention, avoidance and sharing.

Three traps:

- **Share does not mean give away.** The insurance pays money. The customer is still angry with you, and in front of the law you are still responsible.
- **Accept does not mean forget.** It needs a name, a reason and a date. If nobody decides, that is not accepting, that is hoping.
- **People like to forget to avoid.** The cheapest protection for old data is to delete it.

**What is left** after the treatment is the **residual risk**. It is never zero. The owner looks at it and says yes or no.

## What does it cost in a year?
Points are quick, but for the question of money you need money. An old and simple calculation helps:

```
SLE   single loss expectancy        what does it cost, once?             24,000
ARO   annualised rate of occurrence how often in a year?                 0.5    (once in 2 years)
ALE   annualised loss expectancy    SLE x ARO                             12,000
```

So on average, stolen laptops cost 12,000 pounds a year. Encryption for 300 pounds a year is a very good deal. A guard for each laptop is not.

Be honest with such numbers. They are estimates, and for rare events they are nearly guesses. Write down where they come from.

## How long can we live without it?
A **business impact analysis** (BIA) asks for each process of the company: what happens if it stands still? The answers do not come from the IT department, but from the people who do the work. The result is two numbers for each process.

```
      last good copy            failure                  it works again
 ----------|-----------------------|---------------------------|--------->
           <------- RPO ----------> <---------- RTO ---------->
             work that is lost           time without it
```

| Number | Name | Question | Decides about |
|---|---|---|---|
| **RPO** | recovery point objective | How much work may be lost? | How **often** you make a copy |
| **RTO** | recovery time objective | How long may it take until it works again? | How **fast** you must be able to restore |

The two are independent. The crane plan must be back quickly, but a copy from last night is fine. For the bookings it is the other way round: they can wait for some hours, but nothing may get lost.

Some lists have a third number, the **maximum tolerable downtime** (MTD): after that, the company takes damage that cannot be repaired. The RTO must be smaller.

**What needs what?** If the bookings need the network, then the network must be back first, even if nobody ever thinks of it. Write the dependencies down as well.

## Plan and reality
A goal on paper restores nothing. So compare:

1. **RPO against the times of the backup.** One copy each night at one o'clock means: if the server dies at half past twelve in the night, nearly 24 hours are gone.
2. **RTO against a real test.** Bring something back, with a clock in your hand. The time does not run only while data is copied. It also runs while somebody drives, searches and telephones.

If there is a gap, you have two possibilities: improve the technology, or tell the owner honestly that his wish is too expensive. Both are fine. To know about it and say nothing is not.

A good rule for backups is **3-2-1**: three copies, on two different kinds of storage, one of them in another place. Today people add: at least one copy that nobody can change or delete over the network.

## Walkthrough
1. R1: likelihood 3, impact 4. R2: likelihood 4, impact 3.
2. `echo $((24000 / 2))`: 12,000 pounds a year.
3. R1: `Reduce`, encrypt all disks.
4. R2: `Avoid`, delete the website and the data.
5. R3: likelihood 2, impact 5. `Share`, with a liability insurance.
6. R4: likelihood 2, impact 1. `Accept`, with an owner, and `In one year`.
7. R5: likelihood 4, impact 5. `Reduce`, updates and separate backups together: 6 points are left.
8. `Matrix`, `After treatment`: the largest one has 6 points.
9. Bookings: RTO 4 hours, RPO 1 hour. Crane plan: 1 hour and 1 day. Salaries: 1 week and 1 day.
10. One backup each night: up to 24 hours are lost.
11. From 10:05 to 15:50: 345 minutes, and the goal is 240.
12. First the network and the sign-in, because everything else needs them.

## Further reading
- [NIST SP 800-39: Managing Information Security Risk](https://csrc.nist.gov/pubs/sp/800/39/final)
- [NIST SP 800-34 Rev. 1: Contingency Planning Guide](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)
- [ISO/IEC 27005:2022](https://www.iso.org/standard/80585.html)
