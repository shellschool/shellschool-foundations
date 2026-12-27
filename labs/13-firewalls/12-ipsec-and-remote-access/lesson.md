# IPsec and remote access

## What you'll learn
- The two phases of IPsec, and what belongs to each of them
- To read the log and to find the wrong line in a configuration
- Why NAT and IPsec disturb each other
- How people from outside come in, and how strangers try the same
- What makes a second factor strong or weak

## Two sites, one network
**IPsec** is the classic among the VPNs. Almost every firewall in the world speaks it, whatever its maker. So it is the usual choice when two companies, or two sites with different devices, want a tunnel.

It has more parts than WireGuard:

| Name | What it is |
|---|---|
| **IKE** | the conversation in which both sides prove who they are and agree on keys. UDP port 500. From the second message on, strongSwan uses 4500, and it must use it when NAT is in between |
| **ESP** | the encrypted packets themselves. A protocol of its own, number 50, without ports |
| **SA**, security association | the result of an agreement: these partners, these keys, these networks |

The firewall between them must allow all three: UDP 500, UDP 4500 and ESP.

## Two phases
**Phase 1** builds the **IKE SA**, a safe channel for the conversation:

1. Which methods do we use? This is the **proposal**, for example `aes256-sha256-ecp256`: encryption, check sum, key exchange.
2. Who are you? Both sides prove it with a shared secret (**PSK**) or with certificates. Each has a name, its **id**.

**Phase 2** builds the **child SA**, the tunnel for the data:

3. Which networks may talk? These are the **traffic selectors**, TS.
4. Which methods for ESP?

On both sides, everything must fit. The local network here is the remote network there.

The words phase 1 and phase 2 come from the older IKEv1. **IKEv2**, which is used here, calls the results IKE SA and child SA. In its log, the first phase is `IKE_SA_INIT` and `IKE_AUTH`. A child SA that comes later is `CREATE_CHILD_SA`.

**strongSwan** is a free IPsec program for Linux. Its file `/etc/swanctl/swanctl.conf`:

```
connections {
    depot {
        version = 2                          IKEv2
        local_addrs = 203.0.113.2            our address outside
        remote_addrs = 203.0.113.130         theirs
        proposals = aes256-sha256-ecp256     phase 1
        local {  auth = psk  id = office.harbourline.lab  }
        remote { auth = psk  id = depot.harbourline.lab  }
        children {
            net {
                local_ts = 10.20.4.0/24      our network
                remote_ts = 10.30.0.0/24     their network
                esp_proposals = aes256-sha256     phase 2
                start_action = trap
            }
        }
    }
}
secrets {
    ike-depot {
        id = depot.harbourline.lab           whose secret it is
        secret = "the shared secret"
    }
}
```

## Reading the log
```
sudo swanctl --load-all                       read the file again
sudo swanctl --initiate --child net           build the tunnel, and show the log
sudo swanctl --list-sas                       what stands?
sudo journalctl -u strongswan                 the log of the program
```

The place where the log stops tells you where to look:

| The log says | Phase | Look at |
|---|---|---|
| `retransmit 1 of request with message ID 0` | before 1 | address, firewall, is the other side on? |
| `NO_PROPOSAL_CHOSEN`, nothing established | 1 | `proposals`, version, or the other side does not expect your address |
| `AUTHENTICATION_FAILED` | 1 | secret, ids |
| `IKE_SA established`, then `TS_UNACCEPTABLE` | 2 | `local_ts`, `remote_ts` |
| `IKE_SA established`, then `NO_PROPOSAL_CHOSEN` | 2 | `esp_proposals` |
| `CHILD_SA established`, but no data | after | routes, NAT, firewall rules |

The side that is **asked** writes more about the reason than the side that asks. For security, it does not tell the other one much. So call your partner and read both logs together.

## NAT in the way
Most site firewalls translate everything that goes out: masquerading. On Linux, this happens **before** IPsec looks at the packet. The source is then `203.0.113.2`, and this address is not in the traffic selectors. The packet leaves in clear text, on a way that leads nowhere.

The exception must stand above the rule for NAT:

```
sudo nft insert rule ip nat postrouting ip daddr 10.30.0.0/24 accept
```

In the end, look at the counters of `--list-sas`. `out` counts and `in` stays at 0: the other side does not answer, or its answers do not come into the tunnel.

`start_action` says when a tunnel begins: `none` by hand, `start` at once, `trap` with the first packet that needs it.

A tunnel connects networks, it does not check them. The rules in `forward` still decide who may do what.

## People from outside
For a single person at home, companies use WireGuard, IPsec, or a VPN over TLS on port 443. In front of it stands a **portal** where people sign in. It is open to the whole internet, so it is one of the favourite places for attacks:

- **Stolen passwords**: a person has used the same password on another page.
- **Password spraying**: a few common passwords for many users, so that no account is locked.
- **MFA fatigue**: the attacker has the password already. He sends one question after the other to the phone, at night, until somebody presses "Yes".

What helps:

| Measure | Against |
|---|---|
| a second factor (**MFA**) for everybody, without exception | stolen passwords |
| **number matching**: you type the number that the sign-in shows | MFA fatigue |
| **security keys** | also against false sign-in pages |
| locking after wrong attempts | guessing |
| looking at place and time | all of them: nobody can be in two cities within twenty minutes |

If an account has been taken over: end its **sessions**, set a new password, look at what it did, and only then ask how it happened. Do not blame the person. Whoever is afraid will not call you next time.

## Walkthrough
1. `remote_addrs = 203.0.113.130`, `sudo swanctl --load-all`, and initiate again.
2. `NO_PROPOSAL_CHOSEN`.
3. `proposals = aes256-sha256-ecp256`.
4. The secret has a zero: `Pier-7-Foghorn-0418`.
5. `TS_UNACCEPTABLE`.
6. `remote_ts = 10.30.0.0/24`.
7. `sudo nft insert rule ip nat postrouting ip daddr 10.30.0.0/24 accept`.
8. tcpdump shows `ESP(spi=0x...)`.
9. `start_action = trap`, and `sudo swanctl --load-all`.
10. In the chain `forward`: known connections, then port 80 of `files01` for the depot, then drop the rest from `10.30.0.0/24`.
11. Two sessions of `lily`, from two continents.
12. `Sessions`: End. `Users`: Reset password, and a second factor.
13. `tyler`: 17 times denied, then approved.
14. `Policy`: everybody, number matching, lock after 5 or 10 attempts. And a new password for `tyler`.

## Further reading
- [RFC 7296: Internet Key Exchange Protocol Version 2](https://www.rfc-editor.org/rfc/rfc7296)
- [strongSwan documentation: swanctl.conf](https://docs.strongswan.org/docs/5.9/swanctl/swanctlConf.html)
- [NIST SP 800-77: Guide to IPsec VPNs](https://csrc.nist.gov/pubs/sp/800/77/r1/final)
- [MITRE ATT&CK T1621: Multi-Factor Authentication Request Generation](https://attack.mitre.org/techniques/T1621/)
