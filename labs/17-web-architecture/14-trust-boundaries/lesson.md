# Where trust ends

## What you'll learn
- What a trust boundary is, and how to find it in a drawing
- Which things in a request come from the visitor, and can be anything
- How an attacker looks at an architecture, step by step
- How to close doors in several layers

## A map with lines
Draw the parts of a system as boxes and the connections as arrows. Then ask at each arrow: *who controls the data that arrives here?* Where the answer changes, draw a line. This is a **trust boundary**.

```
   stranger          |        web01                       |
                     |                                    |
   browser  ---------|--> nginx ---> Moorings ---> database
                     |        \          \                |
                     |         files      \---------------|---> storage, other companies
                  boundary 1                          boundary 2
```

| Line | What comes across | The question |
|---|---|---|
| internet to nginx | everything | who may knock, and how often? |
| nginx to the application | the text of the visitor, plus the facts of nginx | which part is from nginx, and which from the visitor? |
| application to the database | queries | can the text of a visitor become a command? |
| one customer to another | numbers of bookings | does it belong to him? |
| us to another company | their answers | what if they are wrong, or taken over? |

The program makes a mistake whenever it believes something on the wrong side of the line. Most weaknesses in the lists of OWASP are of this kind.

## Everything in a request is only text
The visitor has a browser, but he does not have to use it. With `curl` he sends what he likes:

| Part of the request | Can the visitor choose it? |
|---|---|
| address, numbers in it, parameters | yes |
| body, hidden fields, values of a menu | yes |
| all headers: `Cookie`, `Referer`, `User-Agent`, `X-Forwarded-For` | yes |
| the address from which the connection comes | not freely. He needs the answers |

Look at the last two lines. nginx sees the real address of the connection. It is `$remote_addr`. The application only sees a header, and believes that nginx wrote it. But this line only *adds* the real address at the end:

```
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
```

If the visitor sends `X-Forwarded-For: 10.20.4.5`, the application gets `10.20.4.5, 203.0.113.50`. A program that takes the first address of the list believes the visitor. At the outermost proxy, the header should be replaced:

```
proxy_set_header X-Forwarded-For $remote_addr;
```

If there is a CDN in front, nginx sees the CDN as the visitor. Then you tell nginx exactly which addresses belong to the CDN, with the module `realip` (`set_real_ip_from`). Never believe the header from everybody.

And one more thought: an address is a weak proof in any case. A page for staff needs a sign-in. The network can be a second condition, not the only one.

## How an attacker looks at it
He does not begin with an attack. He begins with a map.

1. **Which names and addresses are there?** DNS, certificates, old names such as `test.` or `old.`
2. **Which doors are open?** Every port, not only 443.
3. **What stands behind them?** Headers, error pages, the names of cookies, the form of addresses.
4. **Is there a way around?** The application without nginx, the origin without the CDN, the storage without the application.
5. **What do the parts believe?** Headers, numbers in addresses, hidden fields, the inner network.
6. **What was forgotten?** `/metrics`, `/debug`, old versions of an API, backups, test keys.

All possible doors together are the **attack surface**. Each thing that you do not need and switch off makes it smaller. That is the cheapest protection there is.

You do the same as a defender, and you do it first. The rule stays: only your own systems, or with written permission that says exactly what is allowed.

## Closing doors, in layers
One wall is not enough, because people make mistakes. **Defence in depth** means that several layers protect the same thing:

| Layer | For the application behind nginx |
|---|---|
| the program | listens only on `127.0.0.1` |
| the firewall | lets only 22, 80 and 443 through |
| nginx | refuses paths that are not for the public |
| the application | checks at each request who is asking, and what belongs to him |
| the database | gives the role only the rights that it needs |

You know the firewall `ufw` from the module about Linux administration. Allow SSH before you switch it on, or you lock yourself out:

```
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

In nginx, `allow` and `deny` are read from top to bottom, and the first line that fits decides:

```
    location ~ ^/(metrics|debug/) {
        allow 10.20.4.0/24;
        deny  all;
        proxy_pass http://moorings_app;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
```

After each repair, test twice: the trick must fail, **and** the normal way must still work. A lock that keeps out your customers is a failure as well.

## Walkthrough
1. `sudo ss -tlnp`. `0.0.0.0` means every address.
2. `ssh probe curl -s http://10.20.4.20:8001/healthz`
3. `ssh probe curl -s https://moorings.harbourline.lab/staff`
4. The same with `-H`. The header has a space in it, so put the whole command into double quotes: `ssh probe "curl -s -H 'Name: value' URL"`
5. Sign in with `-c jar.txt`, then `-b jar.txt`.
6. `BIND` in the settings, then a restart.
7. Four commands with `ufw`.
8. Change the line in nginx, test, reload, and repeat step 4.
9. `CHECK_OWNER`, a restart, and step 5 once more.
10. The booking with the number 2.
11. The `location` from this lesson. Then `/metrics` with `curl` from here, and from `probe`.
12. `ssh probe nc -zv -w 2 10.20.4.20 8001`, and so on.

## Further reading
- [OWASP: Threat modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [CWE-501: Trust boundary violation](https://cwe.mitre.org/data/definitions/501.html)
- [NIST SP 800-207: Zero trust architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
- [nginx: the realip module](https://nginx.org/en/docs/http/ngx_http_realip_module.html)
