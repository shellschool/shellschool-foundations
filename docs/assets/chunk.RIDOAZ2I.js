import{a as Re,b as oe,c as nt}from"./chunk.2DMNDR5D.js";import{A as Ot,D as Le,a as v,c as bt,d as he,g as Xe,h as yt,i as vt,l as Ae,n as Ne,t as et,u as Tt,v as tt,w as Ce}from"./chunk.GEFWE5OV.js";import{A as Q,B as se,F as At,a as ge,c as U,d as le,e as Z,f as Je,g as Ze,h as wt,l as $t,p as V,q as I,r as Qe,t as kt,u as xt,v as St,w as Et,x as $e,y as b}from"./chunk.HURZRIAD.js";var Zt=[["Tab","Complete a command or file name. Press twice to list the choices"],["↑ and ↓","Go through commands you typed before"],["Ctrl+C","Stop the running command, or clear the line"],["Ctrl+Z","Pause the running command. Use fg or bg to continue it"],["Ctrl+D","End input, or log out when the line is empty"],["Ctrl+L","Clear the screen"],["Ctrl+A / Ctrl+E","Jump to the start or end of the line"],["Ctrl+U / Ctrl+K","Cut everything before or after the cursor"],["Ctrl+W","Cut one word. In a browser on Windows or Linux this may close the tab"],["Ctrl+Y","Paste what you cut"],["Ctrl+R","Search your command history"],["!!","The last command. sudo !! is the famous one"],["!$","The last word of the last command"]],Qt=[["|","Send the output of one command into the next","ls /etc | wc -l"],[">","Write output to a file, replacing it","date > now.txt"],[">>","Add output to the end of a file","date >> log.txt"],["<","Read input from a file","sort < names.txt"],["2>","Send only error messages to a file","find / -name x 2> /dev/null"],["2>&1","Send errors to the same place as normal output","ls /nope > all.txt 2>&1"],["&&","Run the next command only if this one worked","mkdir a && cd a"],["||","Run the next command only if this one failed","grep -q x f || echo none"],[";","Run the next command either way","date; uptime"],["&","Run in the background","sleep 60 &"],["$( )","Use the output of a command inside another",'echo "I am $(whoami)"'],["*","Match any characters in a file name","ls *.txt"],["?","Match exactly one character","ls file?.log"],["[ ]","Match one character from a set","ls file[1-3].log"],["{ }","Make several words from one","mkdir -p app/{src,test}"],["~","Your home folder","cd ~"],[". and ..","This folder and the one above","cp ../a.txt ."],["' '","Keep every character exactly as typed","echo '$HOME'"],['" "',"Keep spaces, but still expand variables",'echo "$HOME"'],["\\","Take away the special meaning of the next character","cat my\\ file.txt"]],en={title:"Linux",MAN:St,CATS:kt,KEYS:Zt,SYMS:Qt,first:"ls"},Mn=e=>{let t=e.MAN??xt(e.default);return{symsTitle:e.symsTitle,MAN:t,CATS:[...new Set(Object.values(t).map(n=>n.cat))],KEYS:e.KEYS,SYMS:e.SYMS,title:e.title,first:e.first??Object.keys(t)[0]}};function tn(e,t=en){let{MAN:n,CATS:s,KEYS:o,SYMS:r}=t,i=v("input.g-q",{type:"search",placeholder:`Search ${Object.keys(n).length} commands`,ariaLabel:"Search commands"}),a=v("div.g-side"),l=v("div.g-page"),d=null,u=c=>v("button.g-code",{type:"button",title:e?"Type this into the terminal":"Copy",onClick:()=>e?e(c):navigator.clipboard?.writeText(c)},v("code",{},c),v("span",{},e?"Try it":"Copy")),p=c=>{d=c;let m=n[c];he(l),l.scrollTop=0,c==="#keys"?l.append(v("h2",{},"Keyboard shortcuts"),v("table.g-t",{},o.map(([h,y])=>v("tr",{},v("td",{},v("kbd",{},h)),v("td",{},y))))):c==="#syms"?l.append(v("h2",{},"Symbols the shell understands"),v("table.g-t",{},r.map(([h,y,$])=>v("tr",{},v("td",{},v("code",{},h)),v("td",{},y,u($)))))):m&&bt(l,[v("div.g-h",{},v("h2",{},c),v("span.tag",{},m.cat),Re.data.cmds[c]?v("span.tag.ok",{},`Used ${Re.data.cmds[c]} time${Re.data.cmds[c]>1?"s":""}`):v("span.tag",{},"Not used yet")),v("p.g-sum",{},m.sum[0].toUpperCase()+m.sum.slice(1)+"."),v("pre.g-syn",{},m.syn),m.opts.length?[v("h3",{},"Options"),v("table.g-t",{},m.opts.map(([h,y])=>v("tr",{},v("td",{},v("code",{},h)),v("td",{},y[0].toUpperCase()+y.slice(1)))))]:"",v("h3",{},"Examples"),m.ex.map(([h,y])=>v("div.g-ex",{},u(h),v("p",{},y)))]),f()},f=()=>{let c=i.value.trim().toLowerCase();he(a),c||a.append(...[r&&["#syms",t.symsTitle??"Symbols: | > & *"],o&&["#keys","Keyboard shortcuts"]].filter(Boolean).map(([h,y])=>v("button.g-i",{type:"button",class:d===h?"on":"",onClick:()=>p(h)},y)));let m=0;for(let h of s){let y=Object.entries(n).filter(([$,C])=>C.cat===h&&(!c||$.includes(c)||C.sum.toLowerCase().includes(c)));if(y.length){m+=y.length,a.append(v("div.g-c",{},h));for(let[$,C]of y)a.append(v("button.g-i",{type:"button",class:d===$?"on":"",title:C.sum,onClick:()=>p($)},v("b",{},$),v("span",{},C.sum),Re.data.cmds[$]?v("i.done",{ariaLabel:"used"},Ae("check",13)):""))}}!m&&c&&a.append(v("p.dim",{},"No command matches that. Try a simpler word."))};return i.addEventListener("input",f),i.addEventListener("keydown",c=>{c.key==="Enter"&&a.querySelector(".g-i")?.click()}),p(t.first),{el:v("div.guide",{},v("div.g-l",{},i,a),l),show:p,draw:f}}var Dn={title:"Command Guide",w:840,h:520,min:[360,260],desc:"help manual reference commands",create(e,t){let n=t.lab?.desktop?.term??"terminal",s=tn(o=>{let i=t.desk.open(n);setTimeout(()=>(i?.inst?.term??t.machine.term)?.type(o.replace(/^(\$|#) /,"")),60)},t.machine.book);return e.append(s.el),t.args?.cmd&&s.show(t.args.cmd),{open:o=>o.cmd&&s.show(o.cmd)}}};var Fe=class{constructor(t=[],{start:n=1200,critical:s=[]}={}){this.list=[],this.next=n,this.listeners=new Set,this.critical=new Set(s);for(let o of t)this.add(o)}on(t){return this.listeners.add(t),()=>this.listeners.delete(t)}changed(t,n){for(let s of[...this.listeners])s(t,n)}add(t){let n={ppid:1,user:"root",cpu:0,mem:.1,rss:4200,vsz:17e3,tty:"?",stat:"S",start:"Oct08",time:"0:00",ni:0,threads:1,disk:0,net:0,...t};return n.pid??=this.next++,n.base=n.cpu,n.name??=n.cmd.split(" ")[0].split("/").pop(),this.list.push(n),n}spawn(t){this.next+=1+Math.floor(Math.random()*4);let n=this.add({start:"now",...t});return this.changed("spawn",n),n}get(t){return this.list.find(n=>n.pid===+t)}kids(t){return this.list.filter(n=>n.ppid===+t)}drop(t){let n=this.list.findIndex(s=>s.pid===t);if(n>=0){let[s]=this.list.splice(n,1);this.changed("exit",s)}}kill(t,n=15,s=null){let o=this.get(t);return o?s&&s.name!=="root"&&o.user!==s.name?"EPERM":n===0?"ok":n===19||n===20?(o.stat="T",o.base=o.cpu=0,this.changed("stop",o),"ok"):n===18?(o.stat="S",this.changed("cont",o),"ok"):o.stubborn&&n!==9?(this.changed("ignored",o),"ok"):(this.drop(o.pid),o.onKill?.(n),this.changed("killed",o),"ok"):"ESRCH"}tick(){for(let t of this.list)t.base>.2?t.cpu=Math.max(0,+(t.base*(.86+Math.random()*.28)).toFixed(1)):t.cpu=Math.random()<.06?+(Math.random()*.9).toFixed(1):0}};var be=(e,t)=>String(e).padStart(t),ee=(e,t)=>String(e).padEnd(t),ye=e=>e.who.name==="root",nn="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",st=e=>Array.from({length:e},()=>nn[Math.floor(Math.random()*64)]).join(""),at=(e,t)=>({name:t,...e.users[t]});async function De(e){let t=Uint8Array.from(atob(e.padEnd(Math.ceil(e.length/4)*4,"=")),s=>s.charCodeAt(0)),n=new Uint8Array(await crypto.subtle.digest("SHA-256",t));return"SHA256:"+btoa(String.fromCharCode(...n)).replace(/=+$/,"")}var de={ed25519:["ssh-ed25519","id_ed25519","ED25519",256],rsa:["ssh-rsa","id_rsa","RSA",3072],ecdsa:["ecdsa-sha2-nistp256","id_ecdsa","ECDSA",256]},sn=(e,t,n)=>{let[s]=de[e],o=e==="ed25519"?"AAAAC3NzaC1lZDI1NTE5AAAAI"+st(43):e==="rsa"?"AAAAB3NzaC1yc2EAAAADAQABAAABgQC"+st(341):"AAAAE2VjZHNhLXNoYTItbmlzdHAyNTYAAAAIbmlzdHAyNTYAAABB"+st(88),r=btoa(JSON.stringify({simulated:!0,type:e,blob:o,comment:t,lock:n?btoa("salt"+n):null}));return{pub:`${s} ${o} ${t}
`,priv:`-----BEGIN OPENSSH PRIVATE KEY-----
${r.match(/.{1,70}/g).join(`
`)}
-----END OPENSSH PRIVATE KEY-----
`}},Ge=e=>{let t=/-----BEGIN OPENSSH PRIVATE KEY-----\n([\s\S]*?)\n-----END/.exec(e??"");if(!t)return null;try{return JSON.parse(atob(t[1].replace(/\n/g,"")))}catch{return null}};function we(e,t="/etc/ssh/sshd_config"){let n={},s={},o=[],r=/^(port|addressfamily|listenaddress|logingracetime|permitrootlogin|strictmodes|maxauthtries|maxsessions|pubkeyauthentication|passwordauthentication|permitemptypasswords|kbdinteractiveauthentication|challengeresponseauthentication|x11forwarding|printmotd|subsystem|allowusers|allowgroups|denyusers|denygroups|authorizedkeysfile|clientaliveinterval|clientalivecountmax|usepam|loglevel|syslogfacility|banner|allowtcpforwarding|allowagentforwarding|usedns|hostkey|match|include|acceptenv|forcecommand|chrootdirectory|printlastlog|permittunnel|gatewayports|kexalgorithms|ciphers|macs)$/,i=l=>{let d=e.tryGet(l)?.data;if(d==null)return;let u=d.split(`
`);for(let p=0;p<u.length;p++){let f=u[p].replace(/(^|\s)#.*/,"").trim();if(!f)continue;let[c,...m]=f.split(/[\s=]+/),h=c.toLowerCase();if(!r.test(h)){o.push(`${l}: line ${p+1}: Bad configuration option: ${c}`);continue}if(h==="match")return;if(h==="include"){let y=m[0][0]==="/"?m[0]:"/etc/ssh/"+m[0],$=le(y);for(let C of[...e.tryGet($)?.c?.keys()??[]].sort())new RegExp("^"+Z(y).replace(/\./g,"\\.").replace(/\*/g,".*")+"$").test(C)&&i($+"/"+C);continue}if(!m.length){o.push(`${l}: line ${p+1}: ${c}: missing argument`);continue}if(/^(permitrootlogin|passwordauthentication|pubkeyauthentication|x11forwarding|permitemptypasswords|usepam)$/.test(h)&&!/^(yes|no|prohibit-password|without-password|forced-commands-only)$/.test(m[0])){o.push(`${l} line ${p+1}: unsupported option "${m[0]}".`);continue}n[h]===void 0&&(n[h]=m.join(" "),s[h]=l)}};return i(t),{...{port:"22",permitrootlogin:"prohibit-password",passwordauthentication:"yes",pubkeyauthentication:"yes",maxauthtries:"6",x11forwarding:"no",permitemptypasswords:"no",logingracetime:"120",clientaliveinterval:"0",allowtcpforwarding:"yes",strictmodes:"yes",authorizedkeysfile:".ssh/authorized_keys .ssh/authorized_keys2",kbdinteractiveauthentication:"no",loglevel:"INFO"},...n,_errors:o,_src:s}}b.sshd=e=>{let[t]=I(e,"tTDf:");if(!ye(e))return e.err(`sshd: no hostkeys available -- exiting.
`),1;let n=we(e.vfs);if(n._errors.length)return e.err(n._errors.join(`
`)+`
/etc/ssh/sshd_config: terminating, ${n._errors.length} bad configuration options
`),e.sh.note("sshd-test","bad"),255;t.T&&e.out(Object.keys(n).filter(s=>s[0]!=="_"&&!["subsystem","printmotd"].includes(s)).sort().map(s=>`${s} ${n[s]}
`).join("")),e.sh.note(t.T?"sshd-T":"sshd-test","ok")};var ot=(e,t)=>{let n=e.sh.net;if(t==="localhost"||t==="127.0.0.1"||t===e.vfs.sys?.host||t===n.ip)return n.self??null;let s=Object.keys(n.remote??{}).find(o=>o===t||o.split(".")[0]===t||n.dns?.[o]===t);return s?n.remote[s]:null};function Nt(e,t){let n=e.vfs.tryGet(e.who.home+"/.ssh/config",{who:e.who})?.data,s={};if(!n)return s;let o=!0;for(let r of n.split(`
`)){let i=r.replace(/^\s*#.*/,"").trim();if(!i)continue;let[a,...l]=i.split(/[\s=]+/);if(a.toLowerCase()==="host"){o=l.some(d=>new RegExp("^"+d.replace(/\./g,"\\.").replace(/\*/g,".*").replace(/\?/g,".")+"$").test(t));continue}o&&(s[a.toLowerCase()]??=l.join(" "))}return s}async function Ie(e,t,n={}){let[s,o]=t.includes("@")?[t.slice(0,t.lastIndexOf("@")),t.slice(t.lastIndexOf("@")+1)]:[null,t],r=Nt(e,o),i=o;o=r.hostname??o,s??=n.l??r.user??e.who.name;let a=+(n.p??r.port??22),l=n.J??r.proxyjump,d=O=>n.v&&e.err("debug1: "+O+`
`),u=e.vfs,p=e.who.home,f=u.tryGet(p+"/.ssh/config");if(f&&f.mode&18)return e.err(`Bad owner or permissions on ${p}/.ssh/config
`),null;if(d("OpenSSH_9.6p1 Ubuntu-3ubuntu13.5, OpenSSL 3.0.13"),Object.keys(r).length&&d(`${p}/.ssh/config: Applying options for ${i}`),l){if(!ot(e,Nt(e,l.split("@").pop()).hostname??l.split("@").pop()))return e.err(`ssh: Could not resolve hostname ${l}: Name or service not known
kex_exchange_identification: Connection closed by remote host
`),null;if(!await Ie(e,l,{...n,J:void 0,p:void 0,quiet:!0}))return null}let c=ot(e,o),m=e.sh.net.dns?.[o]??(o==="localhost"?"127.0.0.1":/^\d/.test(o)?o:c?c.net?.ip??"10.20.4.60":null);if(!c)return e.err(m?`ssh: connect to host ${o} port ${a}: Connection refused
`:`ssh: Could not resolve hostname ${o}: Name or service not known
`),null;if(c.via&&!l)return e.tty&&await e.wait(900),e.err(`ssh: connect to host ${o} port ${a}: Connection timed out
`),null;let h=c.sys??c.vfs.sys,y=h?.sshd??we(c.vfs);if(d(`Connecting to ${o} [${m}] port ${a}.`),+y.port!==a||h&&!h.isActive("ssh.service"))return e.err(`ssh: connect to host ${o} port ${a}: Connection refused
`),null;d("Connection established.");let $=(O,ie=6)=>h?.log("sshd",O,{pid:h.spid=(h.spid??42100)+7,pri:ie,fac:"authpriv",unit:"ssh.service"}),C=`from ${e.sh.net.ip} port ${4e4+Math.floor(Math.random()*2e4)}`,E=p+"/.ssh/known_hosts",q=a===22?o:`[${o}]:${a}`,L=(u.tryGet(E)?.data??"").split(`
`).find(O=>O.split(" ")[0].split(",").includes(q)),k=c.hostkey??btoa("hk"+c.host).replace(/=/g,"").slice(0,22)+"aQ7",T=c.fingerprint;if(L&&!L.includes(k))return e.err(`@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Someone could be eavesdropping on you right now (man-in-the-middle attack)!
It is also possible that a host key has just been changed.
The fingerprint for the ED25519 key sent by the remote host is
${T}.
Please contact your system administrator.
Add correct host key in ${E} to get rid of this message.
Offending ED25519 key in ${E}:${u.get(E).data.split(`
`).indexOf(L)+1}
  remove with:
  ssh-keygen -f '${E}' -R '${q}'
Host key for ${q} has changed and you have requested strict checking.
Host key verification failed.
`),e.sh.note("hostkey-changed",o),null;if(!L){e.out(`The authenticity of host '${q} (${m})' can't be established.
ED25519 key fingerprint is ${T}.
This key is not known by any other names.
`);let O=await e.term.ask("Are you sure you want to continue connecting (yes/no/[fingerprint])? ");if(O.trim()!=="yes"&&O.trim()!==T)return e.err(`Host key verification failed.
`),null;u.exists(le(E))||u.mkdir(le(E),e.who,{mode:448}),u.write(E,`${q} ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${k}
`,e.who,{append:!0}),e.err(`Warning: Permanently added '${q}' (ED25519) to the list of known hosts.
`)}let S=c.users[s],H=y.allowusers?y.allowusers.split(/\s+/).some(O=>O.split("@")[0]===s||O.includes("*")&&new RegExp("^"+O.replace(/\*/g,".*")+"$").test(s)):y.allowgroups?y.allowgroups.split(/\s+/).some(O=>S?.groups?.includes(O)):!0,P=S&&S.expire!==""&&S.expire!=null&&S.expire*864e5<e.sh.now(),W=S&&H&&!P&&!(s==="root"&&y.permitrootlogin==="no");S&&!H&&$(`User ${s} ${C.replace(/ port.*/,"")} not allowed because not listed in AllowUsers`,4),P&&$(`pam_unix(sshd:account): account ${s} has expired (account expired)`,4);let ne=["publickey",...y.passwordauthentication==="yes"?["password"]:[]].filter(O=>O!=="publickey"||y.pubkeyauthentication==="yes");d("Authentications that can continue: "+ne.join(","));let K=O=>($(`Accepted ${O} for ${s} ${C} ssh2`),$(`pam_unix(sshd:session): session opened for user ${s}(uid=${S.uid}) by ${s}(uid=0)`),n.quiet||e.sh.note("ssh-auth",O.split(":")[0]==="password"?"password":"publickey"),{R:c,u:s,h:i,how:O,forced:K.forced});if(ne.includes("publickey")&&!n.nokeys){let O=[],ie=e.sh.get("SSH_AUTH_SOCK")?e.sh.agent??[]:[];for(let M of ie)O.push({k:M,label:M.comment,agent:!0});let Y=n.i?[e.abs(n.i)]:r.identityfile?[U(r.identityfile.replace(/^~/,p),p)]:["id_rsa","id_ecdsa","id_ed25519"].map(M=>`${p}/.ssh/${M}`);for(let M of Y){let ae=u.tryGet(M,{who:e.who});if(!ae){n.i&&e.err(`Warning: Identity file ${n.i} not accessible: No such file or directory.
`);continue}if(ae.mode&63){e.err(`@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
Permissions ${ae.mode.toString(8).padStart(4,"0")} for '${M}' are too open.
It is required that your private key files are NOT accessible by others.
This private key will be ignored.
Load key "${M}": bad permissions
`),e.sh.note("key-open",M);continue}let me=Ge(ae.data);if(!me){e.err(`Load key "${M}": error in libcrypto
`);continue}O.some(g=>g.k.blob===me.blob)||O.push({k:me,label:M})}for(let{k:M,label:ae,agent:me}of O){if(d(`Offering public key: ${ae} ${de[M.type][2]} ${await De(M.blob)}${me?" agent":""}`),!S)continue;let g=c.vfs.tryGet(S.home+"/.ssh/authorized_keys"),w=g?.data.split(`
`).find(R=>R.includes(M.blob)&&R.trim()[0]!=="#");if(!w)continue;let x=[[S.home,c.vfs.tryGet(S.home)],[S.home+"/.ssh",c.vfs.tryGet(S.home+"/.ssh")],[S.home+"/.ssh/authorized_keys",g]].find(([,R])=>R&&(R.mode&18||R.u!==s&&R.u!=="root"));if(x&&y.strictmodes!=="no"){$(`Authentication refused: bad ownership or modes for ${x[1].t==="d"?"directory":"file"} ${x[0]}`,4);continue}if(!W)continue;if(d(`Server accepts key: ${ae}`),M.lock&&!me){let R=!1;for(let z=0;z<3&&!R;z++){let A=await e.term.ask(`Enter passphrase for key '${ae}': `,{secret:!0});R=btoa("salt"+A)===M.lock}if(!R)continue}let j=/(?:^|,|\s)command="([^"]*)"/.exec(w.split(M.blob)[0]);K.forced=j?.[1];let D=/from="([^"]*)"/.exec(w.split(M.blob)[0]);if(D&&!D[1].split(",").some(R=>new RegExp("^"+R.replace(/\./g,"\\.").replace(/\*/g,".*")+"$").test(e.sh.net.ip))){$(`Authentication tried for ${s} with correct key but not from a permitted host`,4),K.forced=void 0;continue}return K(`publickey: ${de[M.type][2]} ${await De(M.blob)}`.replace("publickey:","publickey"))}}if(ne.includes("password")&&!n.batch)for(let O=0;O<3;O++){let ie=await e.term.ask(`${s}@${o}'s password: `,{secret:!0});if(W&&!S.locked&&S.password&&ie===S.password&&!(s==="root"&&y.permitrootlogin!=="yes"))return K("password");$(`Failed password for ${S?"":"invalid user "}${s} ${C} ssh2`,4),O<2&&e.err(`Permission denied, please try again.
`)}else $(`Connection closed by ${S?"authenticating":"invalid"} user ${s} ${e.sh.net.ip} [preauth]`,4);return e.err(`${s}@${o}: Permission denied (${ne.join(",")||"none"}).
`),e.sh.note("ssh-denied",ne.join(",")),null}var Rt=(e,t)=>{let n=e.sh.users,s=e.sh.net;e.sh.pushFrame("ssh",()=>{e.sh.vfs=t.R.vfs,e.sh.host=t.R.host,e.sh.procs=t.R.procs??e.sh.procs,e.sh.users=t.R.users._groups?t.R.users:{...n,...t.R.users},t.R.net&&(e.sh.net=t.R.net),e.sh.login(t.u)}),Object.assign(e.sh.frames.at(-1),{users:n,net:s,label:t.h,sudoUntil:e.sh.sudoUntil}),e.sh.sudoUntil=0};b.ssh=async e=>{let[t,n]=I(e,"p:i:vNfTtJ:L:D:R:l:o:AXqC",{},{stopAtFirst:!0});if(!n[0])throw new V("usage: ssh [-fNv] [-i identity_file] [-J destination] [-L address] [-p port] destination [command [argument ...]]",255);/BatchMode=yes/.test(t.o??"")&&(t.batch=!0),/PubkeyAuthentication=no/.test(t.o??"")&&(t.nokeys=!0),/PreferredAuthentications=password/.test(t.o??"")&&(t.nokeys=!0);let s=await Ie(e,n[0],t);if(!s)return 255;let o=[];if(t.L){let i=/^(?:([\w.]+):)?(\d+):([^:]+):(\d+)$/.exec(t.L);if(!i)return e.err(`Bad local forwarding specification '${t.L}'
`),255;let a=e.sh.net,l=+i[2];if(a.listen.some(d=>d.port===l)){if(e.err(`bind [127.0.0.1]:${l}: Address already in use
channel_setup_fwd_listener_tcpip: cannot listen to port: ${l}
Could not request local forwarding.
`),t.N)return 255}else{let d={proto:"tcp",addr:"127.0.0.1",port:l,name:"ssh",pid:e.sh.procs.next++};a.listen.push(d),(a.fwd??={})[l]={R:s.R,host:i[3],port:+i[4]},o.push(()=>{a.listen=a.listen.filter(u=>u!==d),delete a.fwd[l]}),e.sh.note("tunnel",t.L)}}if(t.D&&e.sh.note("tunnel","-D "+t.D),t.f&&(t.N||n.length>1))return 0;if(t.N)try{for(;;)await e.wait(400)}finally{o.forEach(i=>i())}let r=s.forced??n.slice(1).join(" ");if(r){Rt(e,s);let i=e.sh.frames.at(-1);try{return s.forced&&e.sh.note("ssh-forced",s.forced),await e.sh.exec($t(r),{...e.io,tty:!!t.t})}finally{e.sh.popFrame(),o.forEach(a=>a()),e.sh.note("ssh-ran",s.h)}}Rt(e,s),e.sh.frames.at(-1).undo=o,e.out(`Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-49-generic x86_64)

${s.R.vfs.tryGet("/etc/motd")?.data,""}Last login: Tue Nov 17 18:02:11 2026 from 10.20.4.8
`),e.sh.note("ssh",s.h)};b.scp=async e=>{let[t,n]=I(e,"rP:i:qpJ:");if(n.length<2)throw new V("usage: scp [-r] [-i identity_file] [-P port] source ... target");let s=/^([^/:]+):(.*)$/,o=n.at(-1),r=s.exec(o),i=n.slice(0,-1),a=s.exec(i[0]);if(!a==!r)return e.err(`scp: one side must be remote, like user@host:/path
`),1;let l=await Ie(e,(a??r)[1],{i:t.i,p:t.P,J:t.J});if(!l)return 255;let d=at(l.R,l.u),u=f=>U((f||".").replace(/^~\/?/,""),d.home),p=0;for(let f of i){let c=a?{v:l.R.vfs,w:d,p:u(s.exec(f)?.[2]??f)}:{v:e.vfs,w:e.who,p:e.abs(f)},m=a?{v:e.vfs,w:e.who,p:e.abs(o)}:{v:l.R.vfs,w:d,p:u(r[2])};try{let h=c.v.get(c.p,{who:c.w});if(h.t==="d"){if(!t.r){e.err(`scp: local "${f}" is not a regular file
`),p=1;continue}let $=m.p;m.v.exists($)&&($=U(Z(c.p),$));for(let C of c.v.descend(c.p,c.w)){let E=$+C.path.slice(c.p.length);C.node.t==="d"?m.v.mkdir(E,m.w,{parents:!0}):C.node.t==="f"&&(m.v.write(E,c.v.read(C.path,c.w),m.w,{bin:C.node.bin}),e.out(`${ee(Z(E),45)} 100% ${be(c.v.size(C.node),6)}     1.1MB/s   00:00    
`))}a?e.sh.note("wrote",$):e.sh.note("scp-up",$);continue}c.v.read(c.p,c.w);let y=m.p;m.v.tryGet(y)?.t==="d"&&(y=U(Z(c.p),y)),m.v.write(y,h.data,m.w,{bin:h.bin}),a?e.sh.note("wrote",y):e.sh.note("scp-up",y),e.out(`${ee(Z(c.p),45)} 100% ${be(c.v.size(h),6)}     1.1MB/s   00:00    
`)}catch(h){if(!(h instanceof ge))throw h;e.err(`scp: ${s.exec(f)?.[2]??f}: ${h.message}
`),p=1}}return p};b["ssh-keygen"]=async e=>{let[t,n]=I(e,"t:b:C:f:N:lyR:pqE:F:"),s=e.who.home+"/.ssh";if(t.R){let c=t.f?e.abs(t.f):s+"/known_hosts",m=e.vfs.tryGet(c),h=m?.data.split(`
`)??[];return h.some(y=>y.split(" ")[0].split(",").includes(t.R))?(e.vfs.write(c+".old",m.data,e.who),e.vfs.write(c,h.filter(y=>!y.split(" ")[0].split(",").includes(t.R)).join(`
`),e.who),e.out(`# Host ${t.R} found: line ${h.findIndex(y=>y.startsWith(t.R))+1}
${c} updated.
Original contents retained as ${c}.old
`),e.sh.note("hostkey-removed",t.R),0):(e.err(`Host ${t.R} not found in ${c}
`),1)}if(t.F){let c=(e.vfs.tryGet(s+"/known_hosts")?.data??"").split(`
`).filter(m=>m.split(" ")[0].split(",").includes(t.F));return e.out(c.map(m=>`# Host ${t.F} found
${m}
`).join("")),+!c.length}if(t.l){let c=e.abs(t.f??s+"/id_ed25519.pub");if(!e.vfs.exists(c))return e.err(`ssh-keygen: ${t.f??c}: No such file or directory
`),255;e.vfs.exists(c+".pub")&&(c+=".pub");for(let m of e.vfs.read(c,e.who).split(`
`).filter(h=>h.trim()&&h[0]!=="#")){let h=/(ssh-\w+|ecdsa-\S+)\s+(\S+)\s*(.*)$/.exec(m);if(!h)continue;let y=Object.values(de).find($=>$[0]===h[1]);e.out(`${y?.[3]??256} ${await De(h[2])} ${h[3]||"no comment"} (${y?.[2]??"ED25519"})
`)}return e.sh.note("key-listed",c),0}if(t.y){let c=Ge(e.vfs.read(e.abs(t.f??s+"/id_ed25519"),e.who));return c?(e.out(`${de[c.type][0]} ${c.blob} ${c.comment}
`),0):(e.err(`Load key: invalid format
`),255)}let o=async()=>{for(;;){let c=await e.term.ask("Enter passphrase (empty for no passphrase): ",{secret:!0});if(c&&c.length<5){e.err(`Saving key failed: passphrase is too short (minimum five characters)
`);continue}if(c===await e.term.ask("Enter same passphrase again: ",{secret:!0}))return c;e.err(`Passphrases do not match.  Try again.
`)}};if(t.p){let c=e.abs(t.f??s+"/id_ed25519"),m=Ge(e.vfs.read(c,e.who));if(!m)return e.err(`Failed to load key: invalid format
`),255;if(m.lock&&btoa("salt"+await e.term.ask("Enter old passphrase: ",{secret:!0}))!==m.lock)return e.err(`Failed to load key: incorrect passphrase supplied to decrypt private key
`),255;let h=t.N??await o();m.lock=h?btoa("salt"+h):null;let y=btoa(JSON.stringify(m));return e.vfs.write(c,`-----BEGIN OPENSSH PRIVATE KEY-----
${y.match(/.{1,70}/g).join(`
`)}
-----END OPENSSH PRIVATE KEY-----
`,e.who),e.out(`Your identification has been saved with the new passphrase.
`),e.sh.note("key-passphrase",h?"set":"none"),0}let r=t.t??"ed25519";if(!de[r])return e.err(`unknown key type ${r}
`),255;let i=de[r],a=r==="rsa"?+(t.b??3072):i[3];if(r==="rsa"&&a<1024)return e.err(`Invalid RSA key length: minimum is 1024 bits
`),255;t.q||e.out(`Generating public/private ${r} key pair.
`);let l=t.f;if(l||(l=(await e.term.ask(`Enter file in which to save the key (${s}/${i[1]}): `)).trim()||`${s}/${i[1]}`),l=e.abs(l.replace(/^~/,e.who.home)),e.vfs.exists(l)&&(e.out(`${l} already exists.
`),!/^y/i.test(await e.term.ask("Overwrite (y/n)? "))))return 1;if(!e.vfs.exists(le(l))){if(le(l)!==s)return e.err(`Saving key "${l}" failed: No such file or directory
`),1;e.vfs.mkdir(s,e.who,{mode:448}),e.out(`Created directory '${s}'.
`)}let d=t.N??await o(),u=sn(r,t.C??`${e.who.name}@${e.sh.host}`,d);e.vfs.write(l,u.priv,e.who,{mode:384}),e.vfs.write(l+".pub",u.pub,e.who,{mode:420});let p=await De(u.pub.split(" ")[1]),f=()=>{let c=Array.from({length:9},()=>Array(17).fill(" ")),m=8,h=4;for(let y of p.slice(7)){let $=y.charCodeAt(0);for(let C of[$&3,$>>2&3]){m=Math.max(0,Math.min(16,m+(C&1?1:-1))),h=Math.max(0,Math.min(8,h+(C&2?1:-1)));let E=" .o+=*BOX@%&#/^".indexOf(c[h][m]);c[h][m]=" .o+=*BOX@%&#/^"[Math.min(14,E+1)]}}return c[4][8]="S",c[h][m]="E",`+--[${`${i[2]} ${a}`}]--+
`.replace(/^\+--(.*)--\+$/m,(y,$)=>"+"+$.padStart(9+Math.ceil($.length/2),"-").padEnd(17,"-")+"+")+c.map(y=>`|${y.join("")}|
`).join("")+`+----[SHA256]-----+
`};t.q||e.out(`Your identification has been saved in ${l}
Your public key has been saved in ${l}.pub
The key fingerprint is:
${p} ${u.pub.trim().split(" ")[2]}
The key's randomart image is:
${f()}`),e.sh.note("keygen",r),d&&e.sh.note("key-passphrase","set")};b["ssh-copy-id"]=async e=>{let[t,n]=I(e,"i:p:f"),s=n[0];if(!s)throw new V("Usage: /usr/bin/ssh-copy-id [-i [identity_file]] [-p port] [user@]hostname");let o=t.i?e.abs(t.i):["id_ed25519","id_rsa","id_ecdsa"].map(p=>`${e.who.home}/.ssh/${p}.pub`).find(p=>e.vfs.exists(p));if(o&&!o.endsWith(".pub")&&(o+=".pub"),!o||!e.vfs.exists(o))return e.err(`/usr/bin/ssh-copy-id: ERROR: No identities found
`),1;let r=e.vfs.read(o,e.who);e.err(`/usr/bin/ssh-copy-id: INFO: Source of key(s) to be installed: "${o}"
/usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s), to filter out any that are already installed
/usr/bin/ssh-copy-id: INFO: 1 key(s) remain to be installed -- if you are prompted now it is to install the new keys
`);let i=await Ie(e,s,{p:t.p});if(!i)return 1;let a=at(i.R,i.u),l=i.R.vfs,d=a.home+"/.ssh/authorized_keys";if(l.tryGet(d)?.data.includes(r.split(" ")[1]))return e.err(`
/usr/bin/ssh-copy-id: WARNING: All keys were skipped because they already exist on the remote system.
`),0;l.exists(a.home+"/.ssh")||l.put(a.home+"/.ssh",{type:"d",owner:i.u,group:a.group,mode:448,mtime:e.sh.now()});let u=l.tryGet(d);u?u.data+=(u.data.endsWith(`
`)||!u.data?"":`
`)+r:l.put(d,{data:r,owner:i.u,group:a.group,mode:384,mtime:e.sh.now()}),e.out(`
Number of key(s) added: 1

Now try logging into the machine, with:   "ssh '${s}'"
and check to make sure that only the key(s) you wanted were added.

`),e.sh.note("copy-id",i.h)};b["ssh-agent"]=e=>{e.out(`SSH_AUTH_SOCK=/tmp/ssh-XXXXXXq1Tb7c/agent.4182; export SSH_AUTH_SOCK;
SSH_AGENT_PID=4183; export SSH_AGENT_PID;
echo Agent pid 4183;
`),e.sh.agent??=[],e.sh.note("agent")};b["ssh-add"]=async e=>{let[t,n]=I(e,"lLDdt:");if(!e.sh.get("SSH_AUTH_SOCK"))return e.err(`Could not open a connection to your authentication agent.
`),2;let s=e.sh.agent??=[];if(t.D)return s.length=0,e.err(`All identities removed.
`),0;if(t.l||t.L){if(!s.length)return e.out(`The agent has no identities.
`),1;for(let r of s)e.out(t.L?`${de[r.type][0]} ${r.blob} ${r.comment}
`:`${de[r.type][3]} ${await De(r.blob)} ${r.comment} (${de[r.type][2]})
`);return 0}let o=n.length?n.map(r=>e.abs(r)):["id_rsa","id_ed25519"].map(r=>`${e.who.home}/.ssh/${r}`).filter(r=>e.vfs.exists(r));for(let r of o){let i=e.vfs.get(r,{who:e.who});if(i.mode&63)return e.err(`Permissions ${i.mode.toString(8).padStart(4,"0")} for '${r}' are too open.
`),1;let a=Ge(e.vfs.read(r,e.who));if(!a)return e.err(`Error loading key "${r}": invalid format
`),1;if(a.lock){let l=await e.term.ask(`Enter passphrase for ${r}: `,{secret:!0});for(;btoa("salt"+l)!==a.lock;){if(!l)return 1;l=await e.term.ask("Bad passphrase, try again: ",{secret:!0})}}s.some(l=>l.blob===a.blob)||s.push(a),e.err(`Identity added: ${r} (${a.comment})
`),e.sh.note("agent-key",a.comment)}};b["ssh-keyscan"]=e=>{let[,t]=I(e,"t:p:H");for(let n of t){let s=ot(e,n);s&&(e.err(`# ${n}:22 SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5
`),e.out(`${n} ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${s.hostkey??btoa("hk"+s.host).replace(/=/g,"").slice(0,22)+"aQ7"}
`))}};b.rsync=async e=>{let[t,n]=I(e,"avznrlptgoDhPe:q",{archive:"a",verbose:"v",compress:"z","dry-run":"n",delete:"X",progress:"P","exclude:":"E",stats:"S","human-readable":"h","rsh:":"e",recursive:"r","link-dest:":"K"});if(n.length<2)throw new V(`rsync  version 3.2.7  protocol version 31
Usage: rsync [OPTION]... SRC [SRC]... DEST
  or   rsync [OPTION]... SRC [SRC]... [USER@]HOST:DEST`);let s=/^([^/:]+):(.*)$/,o=n.at(-1),r=s.exec(o),i=s.exec(n[0]);if(i&&r)return e.err(`The source and destination cannot both be remote.
`),1;let a=null;if(i||r){let L=(t.e??"").split(/\s+/),k=T=>{let S=L.indexOf(T);return S>0?L[S+1]:void 0};if(a=await Ie(e,(i??r)[1],{i:k("-i"),p:k("-p")}),!a)return e.err(`rsync: connection unexpectedly closed (0 bytes received so far) [sender]
rsync error: unexplained error (code 255) at io.c(232) [sender=3.2.7]
`),255}let l={v:e.vfs,w:e.who,p:L=>e.abs(L)},d=a&&{v:a.R.vfs,w:at(a.R,a.u),p:L=>U((L||".").replace(/^~\/?/,""),a.R.users[a.u].home)},u=i?d:l,p=r?d:l,f=[].concat(t.E??[]).map(L=>new RegExp("(^|/)"+L.replace(/\/$/,"").replace(/\./g,"\\.").replace(/\*/g,"[^/]*")+"(/|$)")),c=[],m=[],h=0,y=0,$=0,C=0,E=p.p(r?r[2]:o),q=new Set;if(!t.r&&!t.a)for(let L of n.slice(0,-1)){let k=u.p(i?s.exec(L)[2]:L);if(u.v.tryGet(k)?.t==="d")return e.out(`skipping directory ${L}
`),0}try{if(!p.v.exists(E)&&!t.n){if(!p.v.exists(le(E)))return e.err(`rsync: [Receiver] mkdir "${E}" failed: No such file or directory (2)
rsync error: error in file IO (code 11) at main.c(791) [Receiver=3.2.7]
`),11;p.v.mkdir(E,p.w),c.push(`created directory ${E}`)}for(let L of n.slice(0,-1)){let k=i?s.exec(L)[2]:L,T=u.p(k),S=u.v.get(T,{who:u.w}),H=S.t==="d"&&!/\/$/.test(k)?E+"/"+Z(T):S.t==="d"?E:E+"/"+Z(T);for(let P of[...u.v.descend(T,u.w)]){let W=P.path.slice(T.length).replace(/^\//,""),ne=(H===E?"":Z(T)+(W?"/":""))+W;if(f.some(Y=>Y.test(ne)))continue;let K=H+(W?"/"+W:"");q.add(K);let O=p.v.tryGet(K,{follow:!1});if(P.node.t==="d"){if(!O&&(c.push((ne||".")+"/"),!t.n&&(p.v.mkdir(K,p.w,{parents:!0,mode:P.node.mode}),t.a&&p.w.name==="root"))){let Y=p.v.get(K);Y.u=P.node.u,Y.g=P.node.g}continue}if($+=u.v.size(P.node),P.node.t==="l"){O||(c.push(`${ne} -> ${P.node.target}`),t.n||p.v.link(P.node.target,K,p.w));continue}if(O&&O.data===P.node.data&&(!t.a||Math.abs(O.m-P.node.m)<1e3))continue;if(t.K&&!O){let Y=p.v.tryGet(U([].concat(t.K)[0],E)+K.slice(E.length));if(Y&&Y.t==="f"&&Y.data===P.node.data&&Math.abs(Y.m-P.node.m)<1e3){t.n||p.v.link(U([].concat(t.K)[0],E)+K.slice(E.length),K,p.w,{hard:!0}),h++;continue}}let ie;try{ie=u.v.read(P.path,u.w)}catch{e.err(`rsync: [sender] send_files failed to open "${P.path}": Permission denied (13)
`),C=23;continue}if(c.push(ne),y+=u.v.size(P.node),!t.n){let Y=p.v.write(K,ie,p.w,{bin:P.node.bin,m:t.a?P.node.m:void 0});t.a&&(Y.mode=P.node.mode,p.w.name==="root"&&(Y.u=P.node.u,Y.g=P.node.g))}}}if(t.X){let L=k=>{for(let[T,S]of[...p.v.tryGet(k)?.c??[]]){let H=k+"/"+T;if(q.has(H)){S.t==="d"&&L(H);continue}f.some(P=>P.test(H.slice(E.length+1)))||(m.push(`deleting ${H.slice(E.length+1)}${S.t==="d"?"/":""}`),t.n||p.v.remove(H,p.w,{recursive:!0}))}};for(let k of n.slice(0,-1)){let T=i?s.exec(k)[2]:k;L(/\/$/.test(T)?E:E+"/"+Z(u.p(T)))}}}catch(L){if(!(L instanceof ge))throw L;return e.err(`rsync: ${L.path?`[Receiver] "${L.path}" `:""}failed: ${L.message} (13)
rsync error: some files/attrs were not transferred (see previous errors) (code 23) at main.c(1338) [sender=3.2.7]
`),23}return(t.v||t.n)&&e.out(`sending incremental file list
${[...m,...c].map(L=>L+`
`).join("")}
sent ${(y+412).toLocaleString("en")} bytes  received ${38+c.length*19} bytes  ${((y+900)/1.5).toFixed(2)} bytes/sec
total size is ${$.toLocaleString("en")}  speedup is ${($/(y+450)).toFixed(2)}${t.n?" (DRY RUN)":""}
`),h&&e.sh.note("rsync-linked",h),e.sh.note("rsync",`${t.n?"dry ":""}${t.X?"delete ":""}${o}`),C};var on=1048576,ue=e=>e.vfs.sys,Lt=e=>e.disks.flatMap(t=>(t.fs||!t.parts.length?[t]:[]).concat(t.parts)),ve=(e,t)=>{let n=t.replace(/^\/dev\//,""),s=(e.lvm?.lv??[]).find(o=>`${o.vg}/${o.name}`===n||`mapper/${o.vg}-${o.name}`===n||/^UUID=/.test(t)&&o.uuid&&o.uuid===t.slice(5).replace(/"/g,""));return s?(s.id=`${s.vg}/${s.name}`,s):Lt(e).find(o=>o.name===n||/^UUID=/.test(t)&&o.uuid===t.slice(5).replace(/"/g,"")||/^LABEL=/.test(t)&&o.label===t.slice(6))??e.disks.find(o=>o.name===n)},Mt=e=>e.id??e.name,ze=e=>e.vg?`mapper/${e.vg}-${e.name}`:e.name,Me=(e,t)=>e.mounts.filter(n=>n.dev===Mt(t)).map(n=>n.at),He=(e,t=[])=>{let n=[];return e.forEach(s=>s.forEach((o,r)=>{n[r]=Math.max(n[r]??0,String(o).length)})),e.map(s=>s.map((o,r)=>t.includes(r)?be(o,n[r]):r===s.length-1?o:ee(o,n[r])).join(" ")+`
`).join("")},rt=e=>[["tmpfs","tmpfs",400128,1132,"/run"],...e.mounts.filter(t=>t.at==="/").map(t=>Ct(e,t)),["tmpfs","tmpfs",2000640,0,"/dev/shm"],...e.mounts.filter(t=>t.at!=="/").map(t=>Ct(e,t))],Ct=(e,t)=>{let n=ve(e,t.dev),s=n.fskb??n.kb;return["/dev/"+ze(n),n.fs,s,Math.min(s,(n.used??0)+e.usage(t.at)),t.at]};b.df=e=>{let[t,n]=I(e,"hTiamx:",{"human-readable":"h",inodes:"i"}),s=ue(e),o=rt(s).filter(i=>i[1]!==t.x);if(n.length&&(o=n.flatMap(i=>{let a=e.abs(i);return e.vfs.exists(a)?[rt(s).filter(l=>a===l[4]||a.startsWith(l[4]==="/"?"/":l[4]+"/")).sort((l,d)=>d[4].length-l[4].length)[0]]:(e.err(`df: ${i}: No such file or directory
`),[])})),!o.length)return 1;let r=i=>t.h?Q(i*1024):i;if(t.i)return e.out(He([["Filesystem","Inodes","IUsed","IFree","IUse%","Mounted on"],...o.map(([i,,a,l,d])=>{let u=Math.round(a/16),p=s.inodes?.[d]??Math.round(l/a*u*.12);return[i,u,p,u-p,Math.ceil(p/u*100)+"%",d]})],[1,2,3,4])),e.sh.note("df-i"),0;e.out(He([["Filesystem",...t.T?["Type"]:[],t.h?"Size":"1K-blocks","Used",t.h?"Avail":"Available","Use%","Mounted on"],...o.map(([i,a,l,d,u])=>[i,...t.T?[a]:[],r(l),r(d),r(l-d),Math.ceil(d/l*100)+"%",u])],t.T?[2,3,4,5]:[1,2,3,4]))};b.lsblk=e=>{let[t]=I(e,"fpao:",{fs:"f"}),n=ue(e),s=[];for(let i of n.disks){s.push([i,"disk",""]);let a=(l,d)=>{let u=n.lvm?.pv.find(f=>f.dev===l.name)?.vg,p=(n.lvm?.lv??[]).filter(f=>f.vg===u&&u);p.forEach((f,c)=>s.push([{...f,id:`${f.vg}/${f.name}`,name:`${f.vg}-${f.name}`},"lvm",d+(c===p.length-1?"└─":"├─")]))};i.parts.length||a(i,""),i.parts.forEach((l,d)=>{s.push([l,"part",d===i.parts.length-1?"└─":"├─"]),a(l,d===i.parts.length-1?"  ":"│ ")})}if(t.f)return e.out(`${ee("NAME",7)} FSTYPE FSVER LABEL     ${ee("UUID",38)} FSAVAIL FSUSE% MOUNTPOINTS
`+s.map(([a,,l])=>{let d=Me(n,a)[0],u=d&&rt(n).find(p=>p[4]===d);return`${ee(l+a.name,7)} ${ee(a.fs??"",6)} ${ee(a.fs==="ext4"?"1.0":"",5)} ${ee(a.label??"",9)} ${ee(a.uuid??"",38)} ${be(u?Q((u[2]-u[3])*1024):"",7)} ${be(u?Math.ceil(u[3]/u[2]*100)+"%":"",6)} ${d??""}`.trimEnd()+`
`}).join("")),e.sh.note("lsblk-f"),0;let o=252,r=0;e.out(`NAME    MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
`+s.map(([i,a,l])=>{a==="disk"&&(r=0);let d=Math.max(7,...s.map(([u,,p])=>(p+u.name).length));return a==="lvm"?`${ee(l+i.name,d)} 253:${ee((n.lvm?.lv??[]).findIndex(u=>u.name===i.name.split("-").pop()),4)} 0 ${be(i.size.toUpperCase().replace(".00",""),5)}  0 lvm  ${Me(n,i)[0]??""}
`:`${ee(l+i.name,d)} ${o}:${ee(a==="disk"?n.disks.indexOf(i)*16:n.disks.findIndex(u=>u.parts.includes(i))*16+ +/\d+$/.exec(i.name)[0]+0*r++,4)} 0 ${be(i.size,5)}  0 ${a} ${Me(n,i)[0]??""}
`}).join(""))};b.blkid=e=>{let t=ue(e),n=e.args.find(s=>s[0]!=="-");if(!ye(e)&&!n)return 2;for(let s of[...Lt(t),...t.lvm?.lv??[]].filter(o=>o.fs&&(!n||"/dev/"+o.name===n||`/dev/${o.vg}/${o.name}`===n||"/dev/"+ze(o)===n)))e.out(`/dev/${ze(s)}: ${s.label?`LABEL="${s.label}" `:""}UUID="${s.uuid}" BLOCK_SIZE="4096" TYPE="${s.fs}"
`);e.sh.note("blkid")};var rn=()=>[8,4,4,4,12].map(e=>Array.from({length:e},()=>"0123456789abcdef"[Math.floor(Math.random()*16)]).join("")).join("-"),lt=e=>t=>{let[n,s]=I(t,"L:Fqm:t:",{label:"L"}),o=ue(t);if(!s[0])throw new V(`Usage: ${t.name} [-L volume-label] device`);if(!ye(t))return t.err(`mke2fs 1.47.0 (5-Feb-2023)
${s[0]}: Permission denied while trying to determine filesystem size
`),1;let r=ve(o,s[0]);if(!r)return t.err(`mke2fs 1.47.0 (5-Feb-2023)
The file ${s[0]} does not exist and no size was specified.
`),1;if(Me(o,r).length)return t.err(`mke2fs 1.47.0 (5-Feb-2023)
${s[0]} is mounted; will not make a filesystem here!
`),1;if(r.parts?.length)return t.err(`mke2fs 1.47.0 (5-Feb-2023)
Found a dos partition table in ${s[0]}
This device has partitions: ${r.parts.map(i=>i.name).join(", ")}. Use one of them.
`),1;Object.assign(r,{fs:n.t??e,uuid:rn(),label:n.L,used:28,tree:new Map([["lost+found",t.vfs.node("d",{mode:448})]])}),t.out(`mke2fs 1.47.0 (5-Feb-2023)
Discarding device blocks: done
Creating filesystem with ${Math.round(r.kb/4)} 4k blocks and ${Math.round(r.kb/16)} inodes
Filesystem UUID: ${r.uuid}

Allocating group tables: done
Writing inode tables: done
Creating journal (16384 blocks): done
Writing superblocks and filesystem accounting information: done
`),r.vg&&(r.fskb=r.kb),t.sh.note("mkfs",r.name)};b["mkfs.ext4"]=lt("ext4");b.mkfs=e=>lt("ext4")(e);b["mkfs.xfs"]=lt("xfs");b.fdisk=async e=>{let[t,n]=I(e,"l"),s=ue(e);if(!ye(e))return e.err(`fdisk: cannot open ${n[0]??"/dev/vda"}: Permission denied
`),1;let o=p=>`Disk /dev/${p.name}: ${p.size.replace(/([GM])$/," $1iB")}, ${p.kb*1024} bytes, ${p.kb*2} sectors
Units: sectors of 1 * 512 = 512 bytes
Disklabel type: ${p.parts.length?"gpt":"none"}
${p.parts.length?`
Device      Size Type
${p.parts.map(f=>`/dev/${ee(f.name,6)} ${be(f.size,5)} Linux filesystem
`).join("")}`:""}
`;if(t.l)return e.out(s.disks.filter(p=>!n[0]||"/dev/"+p.name===n[0]).map(o).join(`
`)),e.sh.note("fdisk-l"),0;let r=s.disks.find(p=>"/dev/"+p.name===n[0]);if(!r)return e.err(`fdisk: cannot open ${n[0]??""}: No such file or directory
`),1;e.out(`
Welcome to fdisk (util-linux 2.39.3).
Changes will remain in memory only, until you decide to write them.
Be careful before using the write command.

`);let i=r.parts.map(p=>({...p})),a=!1,l=e.stdin?e.stdin.split(`
`):null,d=async p=>l?(e.out(p+`
`),l.length?l.shift():"q"):e.term.ask(p),u=()=>r.kb-i.reduce((p,f)=>p+f.kb,0);for(;;){let p=(await d(`
Command (m for help): `)).trim();if(p==="m")e.out(`
Help:
   g   create a new empty GPT partition table
   n   add a new partition
   d   delete a partition
   p   print the partition table
   w   write table to disk and exit
   q   quit without saving changes
`);else if(p==="p")e.out(o({...r,parts:i}));else{if(p==="q")return 0;if(p==="g")i=[],a=!0,e.out(`Created a new GPT disklabel (GUID: 6A1F1B52-0C1D).
`);else if(p==="n"){if(u()<1024){e.out(`No free sectors available.
`);continue}let f=i.length+1,c=(await d(`Partition number (${f}-128, default ${f}): `)).trim()||f;await d("First sector (2048-, default 2048): ");let m=(await d("Last sector, +/-sectors or +/-size{K,M,G,T,P} (default: the rest of the disk): ")).trim(),h=/^\+(\d+)([MG])$/.exec(m),y=h?h[1]*{M:1024,G:on}[h[2]]:u();if(y>u()){e.out(`Value out of range.
`);continue}i.push({name:r.name+c,size:Q(y*1024),kb:y,parts:void 0}),a=!0,e.out(`
Created a new partition ${c} of type 'Linux filesystem' and of size ${Q(y*1024).replace(/([GM])$/," $1iB")}.
`)}else if(p==="d"){let f=i.pop();a=!0,e.out(f?`Partition ${/\d+$/.exec(f.name)[0]} has been deleted.
`:`No partition is defined yet!
`)}else if(p==="w"){if(r.parts.some(f=>Me(s,f).length)&&a)return e.err(`fdisk: this disk is in use, so nothing was written.
`),1;r.parts=i,delete r.fs;for(let f of i)e.vfs.put("/dev/"+f.name,{data:"",mode:432,group:"disk"});return e.out(`The partition table has been altered.
Calling ioctl() to re-read partition table.
Syncing disks.
`),e.sh.note("partitioned",r.name),0}else e.out(`${p}: unknown command
`)}}};function Pe(e,t,n,s){let o=ve(t,n);if(!o)return`mount: ${s}: special device ${n} does not exist.`;let r=e.tryGet(s);return!r||r.t!=="d"?`mount: ${s}: mount point does not exist.`:o.fs?t.mounts.some(i=>i.at===s)?`mount: ${s}: /dev/${o.name} already mounted on ${s}.`:(t.mounts.push({dev:Mt(o),at:s,hide:{c:r.c,mode:r.mode,u:r.u,g:r.g}}),r.c=o.tree??=new Map,Object.assign(r,o.meta??{mode:493,u:"root",g:"root"}),e.changed("meta",s),null):`mount: ${s}: wrong fs type, bad option, bad superblock on /dev/${o.name}, missing codepage or helper program, or other error.`}var it=e=>e.get("/etc/fstab").data.split(`
`).map((t,n)=>[t.replace(/#.*/,"").trim(),n+1]).filter(([t])=>t).map(([t,n])=>{let[s,o,r,i,a,l]=t.split(/\s+/);return{dev:s,at:o,fs:r,opt:i,d:a,p:l,i:n}});b.mount=e=>{let[t,n]=I(e,"at:o:vl",{all:"a"}),s=ue(e);if(!n.length&&!t.a)return e.out(`proc on /proc type proc (rw,nosuid,nodev,noexec,relatime)
`+s.mounts.map(a=>`/dev/${ze(ve(s,a.dev))} on ${a.at} type ${ve(s,a.dev).fs} (${a.ro?"ro":"rw"},relatime)
`).join("")),0;if(!ye(e))return e.err(`mount: ${n[1]??n[0]??""}: must be superuser to use mount.
`),32;if(/remount/.test(t.o??"")){let a=s.mounts.find(l=>l.at===e.abs(n.at(-1)??""));return a?(a.ro=/\bro\b/.test(t.o),e.sh.note("remount",(a.ro?"ro ":"rw ")+a.at),0):(e.err(`mount: ${n.at(-1)}: mount point not mounted or bad option.
`),32)}if(t.a){let a=0;for(let l of it(e.vfs)){if(/noauto/.test(l.opt)||l.fs==="swap"||l.at==="none"||s.mounts.some(u=>u.at===l.at))continue;let d=l.fs?Pe(e.vfs,s,l.dev,l.at):`mount: /etc/fstab: parse error at line ${l.i} -- ignored`;d&&(e.err((/special device/.test(d)?`mount: ${l.at}: can't find ${l.dev}.`:d)+`
`),a=32)}return e.sh.note("mount-a",a),a}let[o,r]=n;if(!r){let a=it(e.vfs).find(l=>l.at===e.abs(o)||l.dev===o);if(!a)return e.err(`mount: ${o}: can't find in /etc/fstab.
`),1;o=a.dev,r=a.at}let i=Pe(e.vfs,s,o,e.abs(r));if(i)return e.err(i+`
`),32;e.sh.note("mounted",e.abs(r))};b.umount=e=>{let t=ue(e),[n,s]=I(e,"lf");if(!s[0])throw new V("Usage: umount [-l] source | directory");if(!ye(e))return e.err(`umount: ${s[0]}: must be superuser to unmount.
`),32;let o=s[0],r=t.mounts.find(d=>d.at===e.abs(o)||"/dev/"+d.dev===o);if(!r)return e.err(`umount: ${o}: not mounted.
`),32;let i=t.open.some(d=>(d.path===r.at||d.path.startsWith(r.at+"/"))&&!d.dead&&(d.pid?e.sh.procs.get(d.pid):t.isActive((d.unit??"")+".service")));if(r.at==="/"||!n.l&&i||!n.l&&[e.sh.cwd,...e.sh.frames.map(d=>d.cwd)].some(d=>d===r.at||d.startsWith(r.at+"/")))return e.err(`umount: ${r.at}: target is busy.
`),32;let a=e.vfs.get(r.at),l=ve(t,r.dev);l.tree=a.c,l.meta={mode:a.mode,u:a.u,g:a.g},Object.assign(a,r.hide??{c:new Map}),t.mounts=t.mounts.filter(d=>d!==r),e.sh.note("unmounted",r.at)};b.findmnt=e=>{let t=ue(e);if(e.args.includes("--verify")){let o=0;for(let r of it(e.vfs)){let i=[];r.fs?(!ve(t,r.dev)&&!/^(tmpfs|none|proc|\/swap)/.test(r.dev)&&i.push(`[E] unreachable on boot required source: ${r.dev}`),r.at!=="none"&&!e.vfs.exists(r.at)&&i.push("[E] unreachable on boot required target: No such file or directory")):i.push("[E] parse error: not enough fields"),i.length&&(o+=i.length,e.out(`${r.at??r.dev}
   ${i.join(`
   `)}
`))}return e.out(o?`
0 parse errors, ${o} error${o>1?"s":""}, 0 warnings
`:`Success, no errors or warnings detected
`),e.sh.note("fstab-checked",o),+!!o}let n=e.args.find(o=>o[0]!=="-"),s=t.mounts.filter(o=>!n||o.at===e.abs(n)||"/dev/"+o.dev===n);if(!s.length)return 1;e.out(He([["TARGET","SOURCE","FSTYPE","OPTIONS"],...s.map(o=>[o.at,"/dev/"+o.dev,ve(t,o.dev).fs,"rw,relatime"])]))};b.swapon=e=>{(e.args.includes("--show")||!e.args.length)&&e.out(`NAME      TYPE SIZE USED PRIO
/swap.img file   2G   0B   -2
`)};b.truncate=e=>{let[t,n]=I(e,"s:c",{"size:":"s"});if(t.s===void 0)throw new V(`truncate: you must specify either '--size' or '--reference'
Try 'truncate --help' for more information.`);let s=/^(\d+)([KMG]?)$/.exec(t.s);if(!s)return e.err(`truncate: Invalid number: '${t.s}'
`),1;let o=s[1]*{"":1,K:1024,M:1048576,G:1073741824}[s[2]];for(let r of n){let i=e.abs(r);e.vfs.tryGet(i,{who:e.who})||e.vfs.write(i,"",e.who);let a=e.vfs.get(i,{who:e.who});if(!e.vfs.can(a,"w",e.who))throw new ge("EACCES",i);o<4e6?(a.data=a.data.slice(0,o).padEnd(o,"\0"),delete a.fake):a.fake=o,a.m=e.sh.now(),e.vfs.changed("write",i),e.sh.note("truncated",i)}};b.lsof=e=>{let t=ue(e),n=e.args.join(" "),s=[],o=(r,i,a,l,d,u,p,f)=>s.push([r.slice(0,9),i,a,l,d,u,p,f]);if(/-i/.test(n)){let r=+/:(\d+)/.exec(n)?.[1];for(let i of e.sh.net.listen)(!r||i.port===r)&&o(i.name,i.pid??1,e.sh.procs.get(i.pid)?.user??"root","6u","IPv4","0t0",i.proto.toUpperCase(),`${i.addr==="0.0.0.0"?"*":i.addr}:${i.port} (LISTEN)`);ye(e)||s.splice(0,99,...s.filter(i=>i[2]===e.who.name))}else{let r=e.args.find(i=>i[0]==="/");for(let i of t.open){let a=t.state[(i.unit??"").replace(/(\.service)?$/,".service")];!a?.pid&&!i.pid||/\+L1/.test(n)&&!i.dead||r&&!i.path.startsWith(r)||i.pid&&!e.sh.procs.get(i.pid)||o(a?.name??e.sh.procs.get(i.pid)?.name??i.unit,a?.pid??i.pid,e.sh.procs.get(a?.pid??i.pid)?.user??"root","3w","REG",String(i.node?.fake??4096),"131"+i.path.length*97,i.path+(i.dead?" (deleted)":""))}ye(e)||s.splice(0,99)}if(!s.length)return e.sh.note("lsof",n),1;e.out(He([["COMMAND","PID","USER","FD","TYPE","SIZE/OFF","NODE","NAME"],...s],[1,3,5])),e.sh.note("lsof",n)};b.fuser=e=>{let t=ue(e),n=e.args.find(r=>r[0]==="/"),s=e.args.some(r=>/^-\w*m/.test(r)),o=t.open.filter(r=>(r.path===n||s&&r.path.startsWith(n+"/"))&&(!r.pid||e.sh.procs.get(r.pid)));if(!o.length)return 1;e.out(`${n}: ${o.map(r=>t.st((r.unit??"")+".service").pid??r.pid).join(" ")}
`)};var F=(e,t)=>String(e).padStart(t),ke=(e,t)=>String(e).padEnd(t),G=e=>e.who.name==="root",_=e=>e.vfs.sys,xe=(e,t=[])=>{let n=[];return e.forEach(s=>s.forEach((o,r)=>{n[r]=Math.max(n[r]??0,String(o).length)})),e.map(s=>s.map((o,r)=>t.includes(r)?F(o,n[r]):r===s.length-1?o:ke(o,n[r])).join(" ")+`
`).join("")},qe=e=>_(e)?.pkgs,Dt=b.apt,an=b.dpkg,Gt=`E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)
E: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?
`,ln=e=>{let t=[],n=s=>{let o=e.tryGet(s)?.data;o?.split(`
`).forEach((r,i)=>{let a=/^deb\s+(?:\[([^\]]*)\]\s+)?(\S+)\s+(\S+)\s*(.*)$/.exec(r.trim());a&&t.push({file:s,line:i+1,opt:a[1]??"",url:a[2],suite:a[3]})})};n("/etc/apt/sources.list");for(let s of[...e.tryGet("/etc/apt/sources.list.d")?.c?.keys()??[]].sort())s.endsWith(".list")&&n("/etc/apt/sources.list.d/"+s);return t},ut=(e,t,n=new Set)=>{for(let s of e[t]?.deps??[])n.has(s)||(n.add(s),ut(e,s,n));return n},B=(e,t)=>e[t]?.st==="ii",Be=e=>Object.keys(e).filter(t=>B(e,t)&&e[t].cand&&e[t].cand!==e[t].ver),Pt=e=>{let t=new Set;for(let n of Object.keys(e))B(e,n)&&!e[n].auto&&(t.add(n),ut(e,n,t));return Object.keys(e).filter(n=>B(e,n)&&e[n].auto&&!t.has(n))},It=(e,t,n,s)=>{let o=t[n];o.st="ii",o.ver=s??o.cand??o.ver;for(let i of o.files??[])(!e.vfs.tryGet(i)||o.bad===i)&&e.vfs.put(i,{data:"ELF"+n,bin:!0,mode:493});o.bad&&delete o.bad;for(let[i,a]of Object.entries(o.conf??{}))e.vfs.exists(i)||e.vfs.put(i,{data:a});e.sh.missing.delete(n),(e.sh.installed??=new Set).add(n);let r=e.vfs.tryGet("/var/log/dpkg.log");r&&(r.data+=`${se("%F %T",e.sh.now())} status installed ${n}:amd64 ${o.ver}
`)},dn=(e,t,n,s)=>{let o=t[n];o.st=s||!Object.keys(o.conf??{}).length?"un":"rc";for(let r of o.files??[])e.vfs.exists(r)&&e.vfs.remove(r,null);if(s)for(let r of Object.keys(o.conf??{}))e.vfs.exists(r)&&e.vfs.remove(r,null);o.unit&&_(e).stop(o.unit)};b.apt=async e=>{let t=qe(e);if(!t)return Dt(e);let[n,s]=I(e,"yqsVf",{yes:"y",installed:"I",upgradable:"U",reinstall:"R",purge:"P","dry-run":"s",simulate:"s","only-upgrade":"O","fix-broken":"f"}),[o,...r]=s,i=async d=>{e.tty&&await e.wait(d)};if(!o)return Dt(e);if(["install","remove","purge","upgrade","full-upgrade","dist-upgrade","autoremove","clean","autoclean"].includes(o)&&!G(e)&&!n.s)return e.err(Gt),100;let a=`Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
`,l=async()=>n.y||/^(y|yes|)$/i.test((await e.term.ask("Do you want to continue? [Y/n] ")).trim());if(o==="update"){if(!G(e))return e.err(`Reading package lists... Done
E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)
E: Unable to lock directory /var/lib/apt/lists/
`),100;let d=0,u=0,p=[];for(let c of ln(e.vfs)){u++;let m=!/ubuntu\.test|harbourline\.lab/.test(c.url),h=/signed-by=(\S+)/.exec(c.opt)?.[1],y=/harbourline\.lab/.test(c.url)&&!(h&&e.vfs.exists(h));e.out(`${m||y?"Err":"Hit"}:${u} ${c.url} ${c.suite} ${m?`Release
  404  Not Found`:y?`InRelease
  The following signatures could not be verified because the public key is not available: NO_PUBKEY 7F0CEB10`:"InRelease"}
`),await i(180),m&&p.push(`E: The repository '${c.url} ${c.suite} Release' no longer has a Release file.
N: Updating from such a repository can't be done securely, and is therefore disabled by default.
`),y&&p.push(`E: The repository '${c.url} ${c.suite} InRelease' is not signed.
`),(m||y)&&d++}if(e.out(`Reading package lists... Done
`),d)return e.err(p.join("")),e.sh.note("apt","update-failed"),100;for(let c of Object.values(t))c.later&&(Object.assign(c,c.later),delete c.later);let f=Be(t).length;return e.out(`Building dependency tree... Done
Reading state information... Done
${f?`${f} packages can be upgraded. Run 'apt list --upgradable' to see them.`:"All packages are up to date."}
`),_(e).fresh=!0,e.sh.note("apt","update"),0}if(o==="list"){let d=Object.keys(t).sort().filter(u=>(n.U?Be(t).includes(u):n.I?B(t,u):!0)&&(!r.length||r.some(p=>new RegExp("^"+p.replace(/\*/g,".*")+"$").test(u))));return e.out(`Listing... Done
`+d.map(u=>{let p=t[u],f=Be(t).includes(u);return`${e.tty?$e.grn+u+$e.r:u}/${p.from??"noble"}${f?"":B(t,u)?",now":""} ${p.cand??p.ver} amd64${f?` [upgradable from: ${p.ver}]`:B(t,u)?` [installed${p.auto?",automatic":""}]`:""}
`}).join("")),e.sh.note("apt","list"),0}if(o==="show"){let d=t[r[0]];return d?(e.out(`Package: ${r[0]}
Version: ${d.cand??d.ver}
Priority: optional
Section: ${d.from??"noble"}/main
Installed-Size: ${(d.kb??200)*3} kB
${d.deps?.length?`Depends: ${d.deps.join(", ")}
`:""}Homepage: https://example.com/${r[0]}
Download-Size: ${d.kb??200} kB
APT-Sources: http://archive.ubuntu.test/ubuntu ${d.from??"noble"}/main amd64 Packages
Description: ${d.d}

`),0):(e.err(`N: Unable to locate package ${r[0]}
E: No packages found
`),100)}if(o==="policy")return b["apt-cache"]({...e,args:["policy",...r]});if(o==="search")return e.out(`Sorting... Done
Full Text Search... Done
`+Object.entries(t).filter(([d,u])=>(d+u.d).toLowerCase().includes((r[0]??"").toLowerCase())).map(([d,u])=>`${d}/${u.from??"noble"} ${u.cand??u.ver} amd64${B(t,d)?" [installed]":""}
  ${u.d}

`).join("")),e.sh.note("apt","search"),0;if(o==="clean"||o==="autoclean")return e.sh.note("apt","clean"),0;if(/upgrade$/.test(o)){let d=Be(t),u=d.filter(f=>t[f].hold),p=d.filter(f=>!t[f].hold);if(e.out(`Reading package lists... Done
Building dependency tree... Done
Calculating upgrade... Done
${u.length?`The following packages have been kept back:
  ${u.join(" ")}
`:""}${p.length?`The following packages will be upgraded:
  ${p.join(" ")}
`:""}${p.length} upgraded, 0 newly installed, 0 to remove and ${u.length} not upgraded.
`),!p.length||n.s)return 0;if(!await l())return e.out(`Abort.
`),1;for(let f of p){e.out(`Preparing to unpack .../${f}_${t[f].cand}_amd64.deb ...
Unpacking ${f} (${t[f].cand}) over (${t[f].ver}) ...
Setting up ${f} (${t[f].cand}) ...
`),await i(200);let c=t[f].bad;if(It(e,t,f),t[f].bad=c,/^linux-image|^libc6/.test(f)){e.vfs.put("/var/run/reboot-required",{data:`*** System restart required ***
`});let m=e.vfs.tryGet("/var/run/reboot-required.pkgs");e.vfs.put("/var/run/reboot-required.pkgs",{data:(m?.data??"")+f+`
`})}}return e.sh.note("apt","upgrade"),0}if(o==="install"){e.out(a);let d=[];for(let f of r){let[c]=f.split("=");if(!t[c])return e.err(`E: Unable to locate package ${c}
`),100;if(t[c].hold&&B(t,c))return e.err(`E: Held packages were changed and -y was used without --allow-change-held-packages.
`),100;if(B(t,c)&&!n.R&&!(t[c].cand&&t[c].cand!==t[c].ver)){e.out(`${c} is already the newest version (${t[c].ver}).
`),t[c].auto=!1;continue}d.push(c)}let u=[...new Set(d.flatMap(f=>[...ut(t,f)]))].filter(f=>!B(t,f)&&!d.includes(f));if(!d.length)return e.out(`0 upgraded, 0 newly installed, 0 to remove.
`),0;let p=[...d.filter(f=>!B(t,f)),...u];if(u.length&&e.out(`The following additional packages will be installed:
  ${u.join(" ")}
`),p.length&&e.out(`The following NEW packages will be installed:
  ${p.join(" ")}
`),e.out(`${d.length-d.filter(f=>!B(t,f)).length} ${n.R?"reinstalled":"upgraded"}, ${p.length} newly installed, 0 to remove.
`),n.s)return 0;if(u.length&&!await l())return e.out(`Abort.
`),1;for(let f of[...u,...d])e.out(`Unpacking ${f} (${t[f].cand??t[f].ver}) ...
Setting up ${f} (${t[f].cand??t[f].ver}) ...
`),await i(240),It(e,t,f),t[f].auto=u.includes(f),e.sh.note("pkg-installed",f);return e.sh.note("apt","install"),0}if(o==="remove"||o==="purge"||o==="autoremove"){e.out(a);let d=o==="purge"||n.P,u=o==="autoremove"?Pt(t):r.filter(m=>t[m]?B(t,m)||d&&t[m].st==="rc"?!0:(e.out(`Package '${m}' is not installed, so not removed
`),!1):(e.err(`E: Unable to locate package ${m}
`),!1)),p=o==="autoremove"?[]:Object.keys(t).filter(m=>B(t,m)&&!u.includes(m)&&(t[m].deps??[]).some(h=>u.includes(h))),f=[...u,...p];if(f.length&&e.out(`The following packages will be REMOVED:
  ${f.map(m=>m+(d?"*":"")).join(" ")}
`),e.out(`0 upgraded, 0 newly installed, ${f.length} to remove.
`),!f.length||n.s)return 0;if(!await l())return e.out(`Abort.
`),1;for(let m of f)e.out(`Removing ${m} (${t[m].ver}) ...
${d?`Purging configuration files for ${m} (${t[m].ver}) ...
`:""}`),await i(160),dn(e,t,m,d),e.sh.note("pkg-removed",m);let c=Pt(t);return c.length&&o!=="autoremove"&&e.out(`The following packages were automatically installed and are no longer required:
  ${c.join(" ")}
Use 'sudo apt autoremove' to remove them.
`),e.sh.note("apt",o),0}return e.err(`E: Invalid operation ${o}
`),100};b["apt-get"]=b.apt;b["apt-cache"]=e=>{let t=qe(e)??{},[n,...s]=e.args;if(n==="policy"){for(let o of s){let r=t[o];r&&e.out(`${o}:
  Installed: ${B(t,o)?r.ver:"(none)"}
  Candidate: ${r.hold?r.ver:r.cand??r.ver}
  Version table:
     ${r.cand??r.ver} 500
        500 http://archive.ubuntu.test/ubuntu ${r.from??"noble"}/main amd64 Packages
${B(t,o)?` *** ${r.ver} 100
        100 /var/lib/dpkg/status
`:""}`)}return e.sh.note("apt-policy",s[0]??""),0}if(n==="depends"||n==="rdepends"){let o=s[0];return e.out(o+`
`+(n==="depends"?t[o]?.deps??[]:Object.keys(t).filter(r=>t[r].deps?.includes(o))).map(r=>`  ${n==="depends"?"Depends: ":""}${r}
`).join("")),0}if(n==="search"||n==="show")return b.apt({...e,args:[n,...s]});throw new V(`Usage: apt-cache [options] command

  policy - show versions and where they come from
  depends - what a package needs
  rdepends - what needs this package`,100)};b["apt-mark"]=e=>{let t=qe(e)??{},[n,...s]=e.args;if(n==="showhold")return e.out(Object.keys(t).filter(o=>t[o].hold).map(o=>o+`
`).join("")),0;if(n==="showauto"||n==="showmanual")return e.out(Object.keys(t).filter(o=>B(t,o)&&!!t[o].auto==(n==="showauto")).sort().map(o=>o+`
`).join("")),0;if(!G(e))return e.err(Gt),100;for(let o of s){if(!t[o])return e.err(`E: Unable to locate package ${o}
`),100;n==="hold"?(t[o].hold=!0,e.out(`${o} set on hold.
`)):n==="unhold"?(t[o].hold=!1,e.out(`Canceled hold on ${o}.
`)):(n==="auto"||n==="manual")&&(t[o].auto=n==="auto",e.out(`${o} set to ${n==="auto"?"automatically":"manually"} installed.
`))}e.sh.note("apt-mark",n)};b.dpkg=e=>{let t=qe(e);if(!t)return an(e);let[n,s]=I(e,"lLSVsi",{list:"l",listfiles:"L",search:"S",verify:"V",status:"s",install:"i"},{code:2});if(n.l){let o=Object.keys(t).sort().filter(r=>["ii","rc"].includes(t[r].st)&&(!s.length||s.some(i=>new RegExp("^"+i.replace(/\*/g,".*")+"$").test(r))));return o.length?(e.out(`Desired=Unknown/Install/Remove/Purge/Hold
| Status=Not/Inst/Conf-files/Unpacked/halF-conf/Half-inst/trig-aWait/Trig-pend
|/ Err?=(none)/Reinst-required (Status,Err: uppercase=bad)
`+xe([["||/ Name","Version","Architecture","Description"],["+++-=================","==================","============","================================"],...o.map(r=>[`${t[r].hold?"hi":t[r].st}  ${r}`,t[r].ver,"amd64",t[r].d])])),e.sh.note("dpkg-l"),0):(e.err(`dpkg-query: no packages found matching ${s[0]}
`),1)}if(n.L){for(let o of s){if(!t[o]||!B(t,o))return e.err(`dpkg-query: package '${o}' is not installed
`),1;e.out(["/.",...t[o].files??[],`/usr/share/doc/${o}`,...Object.keys(t[o].conf??{})].join(`
`)+`
`)}return 0}if(n.S){let o=0;for(let r of s){let i=Z(r),a=Object.keys(t).flatMap(l=>(t[l].files??[]).filter(d=>d===r||d.replace(/^\/usr/,"")===r||!r.includes("/")&&d.includes(i)).map(d=>`${l}: ${d}`));a.length?e.out(a.join(`
`)+`
`):(e.err(`dpkg-query: no path found matching pattern ${r}
`),o=1)}return e.sh.note("dpkg-S"),o}if(n.V){let o=0;for(let r of s.length?s:Object.keys(t))B(t,r)&&t[r].bad&&(e.out(`??5??????   ${t[r].bad}
`),o=1);return e.sh.note("dpkg-V"),o}if(n.s){let o=s[0];return t[o]?(e.out(`Package: ${o}
Status: ${t[o].hold?"hold":"install"} ok ${B(t,o)?"installed":"config-files"}
Architecture: amd64
Version: ${t[o].ver}
Description: ${t[o].d}
`),0):(e.err(`dpkg-query: package '${o}' is not installed and no information is available
`),1)}return e.err(`dpkg: error: need an action option

Type dpkg --help for help about installing and deinstalling packages [*];
Use 'apt' or 'aptitude' for user-friendly package management;
`),2};var un=e=>e.disks.flatMap(t=>(t.lvm?[]:[t]).concat(t.parts)),Te=1048576,ct=e=>e.lvm??={pv:[],vg:{},lv:[]},We=e=>{let t=/^\+?([\d.]+)([kKmMgGtT]?)$/.exec(e??"");return t?Math.round(t[1]*{k:1,m:1024,g:Te,t:Te*1024,"":1024}[t[2].toLowerCase()]):NaN},pe=e=>e>=Te?(e/Te).toFixed(2).replace(/\.00$/,".00")+"g":(e/1024).toFixed(2)+"m",_e=(e,t)=>{let n=ct(e),s=n.pv.filter(r=>r.vg===t).reduce((r,i)=>r+i.kb,0),o=n.lv.filter(r=>r.vg===t).reduce((r,i)=>r+i.kb,0);return{tot:s,free:s-o}},fe=e=>t=>G(t)?e(t,_(t),ct(_(t))):(t.err(`  WARNING: Running as a non-root user. Functionality may be unavailable.
  /run/lock/lvm/P_global:aux: open failed: Permission denied
`),5),pt=(e,t)=>{let n=t.replace(/^\/dev\//,"");return ct(e).lv.find(s=>`${s.vg}/${s.name}`===n||`mapper/${s.vg}-${s.name}`===n||/^UUID=/.test(t)&&s.uuid===t.slice(5))??null};b.pvcreate=fe((e,t,n)=>{let s=0;for(let o of e.args.filter(r=>r[0]==="/")){let r=un(t).find(i=>"/dev/"+i.name===o);if(!r){e.err(`  No device found for ${o}.
`),s=5;continue}if(r.parts?.length||t.mounts.some(i=>i.dev===r.name)||n.pv.some(i=>i.dev===r.name)){e.err(`  Cannot use ${o}: ${n.pv.some(i=>i.dev===r.name)?"it is already a physical volume":r.parts?.length?"device is partitioned":"device is in use"}
`),s=5;continue}n.pv.push({dev:r.name,kb:r.kb-4096,vg:null}),r.fs="LVM2_member",e.out(`  Physical volume "${o}" successfully created.
`),e.sh.note("pvcreate",r.name)}return s});b.vgcreate=fe((e,t,n)=>{let[s,...o]=e.args;return n.vg[s]?(e.err(`  A volume group called ${s} already exists.
`),5):o.length?(n.vg[s]={},b.vgextend({...e,args:[s,...o],_new:!0})):(e.err(`  No command with matching syntax recognised.  Run 'vgcreate --help' for more information.
`),3)});b.vgextend=fe((e,t,n)=>{let[s,...o]=e.args;if(!n.vg[s])return e.err(`  Volume group "${s}" not found
  Cannot process volume group ${s}
`),5;for(let r of o){let i=n.pv.find(a=>"/dev/"+a.dev===r);if(!i){let a=b.pvcreate({...e,name:"pvcreate",args:[r]});if(a)return a;i=n.pv.find(l=>"/dev/"+l.dev===r)}if(!i)return e.err(`  Device ${r} not found.
`),5;if(i.vg)return e.err(`  Physical volume '${r}' is already in volume group '${i.vg}'
`),5;i.vg=s}e.out(`  Volume group "${s}" successfully ${e._new?"created":"extended"}
`),e.sh.note("vg",s)});b.lvcreate=fe((e,t,n)=>{let[s,o]=I(e,"L:l:n:",{"size:":"L","extents:":"l","name:":"n"}),r=o[0];if(!n.vg[r])return e.err(`  Volume group "${r??""}" not found
`),5;let i=_e(t,r).free,a=s.l?/^(\d+)%(FREE|VG)$/.test(s.l)?Math.floor(i*parseInt(s.l)/100):+s.l*4096:We(s.L);if(!(a>0))return e.err(`  Please specify either size or extents.
`),3;if(a>i)return e.err(`  Volume group "${r}" has insufficient free space (${Math.floor(i/4096)} extents): ${Math.ceil(a/4096)} required.
`),5;let l=s.n??"lvol"+n.lv.length;if(n.lv.some(u=>u.vg===r&&u.name===l))return e.err(`  Logical Volume "${l}" already exists in volume group "${r}"
`),5;let d={name:l,vg:r,kb:a,size:pe(a)};n.lv.push(d),e.vfs.put(`/dev/${r}/${l}`,{data:"",mode:432,group:"disk"}),e.out(`  Logical volume "${l}" created.
`),e.sh.note("lvcreate",l)});var zt=(e,t)=>t.fs?(t.fskb=t.kb,e.out(`resize2fs 1.47.0 (5-Feb-2023)
Filesystem at /dev/mapper/${t.vg}-${t.name} is mounted; on-line resizing required
The filesystem on /dev/mapper/${t.vg}-${t.name} is now ${Math.round(t.kb/4)} (4k) blocks long.

`),e.sh.note("resize2fs",t.name),0):(e.err(`resize2fs: Bad magic number in super-block while trying to open /dev/${t.vg}/${t.name}
`),1);b.lvextend=fe((e,t,n)=>{let[s,o]=I(e,"L:l:r",{"size:":"L","extents:":"l",resizefs:"r"}),r=pt(t,o[0]??"")??n.lv.find(u=>`${u.vg}/${u.name}`===o[0]);if(!r)return e.err(`  Failed to find logical volume "${(o[0]??"").replace("/dev/","")}"
`),5;let i=_e(t,r.vg).free,a=/^(\+?)(\d+)%(FREE|VG)$/.exec(s.l??""),l=a?Math.floor(i*a[2]/100):s.L?s.L[0]==="+"?We(s.L):We(s.L)-r.kb:NaN;if(!(l>0))return e.err(Number.isNaN(l)?`  Please specify a size.
`:`  New size given is not larger than existing size
`),3;if(l>i)return e.err(`  Insufficient free space: ${Math.ceil(l/4096)} extents needed, but only ${Math.floor(i/4096)} available
`),5;let d=r.kb;if(r.kb+=l,r.size=pe(r.kb),r.fskb??=d,e.out(`  Size of logical volume ${r.vg}/${r.name} changed from ${pe(d)} to ${pe(r.kb)}.
  Logical volume ${r.vg}/${r.name} successfully resized.
`),e.sh.note("lvextend",r.name),s.r)return zt(e,r)});b.resize2fs=e=>{if(!G(e))return e.err(`open: Permission denied while opening device
`),1;let t=pt(_(e),e.args[0]??"");return t?t.fskb===t.kb?(e.out(`resize2fs 1.47.0 (5-Feb-2023)
The filesystem is already that big.  Nothing to do!
`),0):zt(e,t):(e.err(`open: No such file or directory while opening ${e.args[0]??""}
`),1)};b.lvremove=fe(async(e,t,n)=>{let[s,o]=I(e,"fy"),r=pt(t,o[0]??"");if(!r)return e.err(`  Failed to find logical volume
`),5;if(t.mounts.some(i=>i.dev===`${r.vg}/${r.name}`))return e.err(`  Logical volume ${r.vg}/${r.name} contains a filesystem in use.
`),5;if(!s.f&&!s.y&&!/^y/i.test(await e.term.ask(`Do you really want to remove active logical volume ${r.vg}/${r.name}? [y/n]: `)))return 5;n.lv=n.lv.filter(i=>i!==r),e.out(`  Logical volume "${r.name}" successfully removed.
`)});b.pvs=fe((e,t,n)=>{e.out(xe([["  PV","VG","Fmt","Attr","PSize","PFree"],...n.pv.map(s=>{let o=n.pv.filter(a=>a.vg===s.vg),r=s.vg?_e(t,s.vg).free:s.kb,i=o.at(-1)===s;return["  /dev/"+s.dev,s.vg??"","lvm2","a--",pe(s.kb),pe(s.vg?i?Math.min(s.kb,r):Math.max(0,r-o.slice(o.indexOf(s)+1).reduce((a,l)=>a+l.kb,0)):s.kb)]})],[4,5])),e.sh.note("lvm-look")});b.pvdisplay=b.pvs;b.vgs=fe((e,t,n)=>{e.out(xe([["  VG","#PV","#LV","#SN","Attr","VSize","VFree"],...Object.keys(n.vg).map(s=>["  "+s,n.pv.filter(o=>o.vg===s).length,n.lv.filter(o=>o.vg===s).length,0,"wz--n-",pe(_e(t,s).tot),pe(_e(t,s).free)])],[1,2,3,5,6])),e.sh.note("lvm-look")});b.vgdisplay=b.vgs;b.lvs=fe((e,t,n)=>{e.out(xe([["  LV","VG","Attr","LSize"],...n.lv.map(s=>["  "+s.name,s.vg,"-wi-ao----",pe(s.kb)])],[3])),e.sh.note("lvm-look")});b.lvdisplay=b.lvs;b.fallocate=e=>{let[t,n]=I(e,"l:",{"length:":"l"}),s=We(t.l);if(!n[0]||!(s>0))throw new V("Usage: fallocate -l length file");let o=e.abs(n[0]);e.vfs.write(o,"",e.who),e.vfs.get(o).fake=s*1024,e.sh.note("fallocate",o)};b.mkswap=e=>{let t=e.abs(e.args.at(-1)??""),n=e.vfs.tryGet(t);if(!G(e))return e.err(`mkswap: cannot open ${t}: Permission denied
`),1;if(!n)return e.err(`mkswap: cannot open ${t}: No such file or directory
`),1;if(n.mode&63&&e.err(`mkswap: ${t}: insecure permissions ${n.mode.toString(8).padStart(4,"0")}, fix with: chmod 0600 ${t}
`),!n.fake)return e.err(`mkswap: error: swap area needs to be at least 40 KiB
`),1;n.swap=!0,e.out(`Setting up swapspace version 1, size = ${Q(n.fake)} (${n.fake-4096} bytes)
no label, UUID=0a6d2c1e-55b1-4a0c-9d5e-7f3b1c2a9e10
`),e.sh.note("mkswap",t)};b.swapon=e=>{let t=_(e),n=t.swap??=[{name:"/swap.img",kb:2*Te}],s=e.args.find(i=>i[0]!=="-");if(e.args.includes("--show")||!e.args.length)return n.length&&e.out(xe([["NAME","TYPE","SIZE","USED","PRIO"],...n.map((i,a)=>[i.name,"file",Q(i.kb*1024),"0B",String(-2-a)])],[2,3,4])),0;if(!G(e))return e.err(`swapon: ${s}: swapon failed: Operation not permitted
`),255;if(e.args.includes("-a"))return 0;if(!s)throw new V("Usage: swapon [options] [file]");let o=e.abs(s),r=e.vfs.tryGet(o);if(!r)return e.err(`swapon: cannot open ${o}: No such file or directory
`),255;if(!r.swap)return e.err(`swapon: ${o}: read swap header failed
`),255;r.mode&63&&e.err(`swapon: ${o}: insecure permissions ${r.mode.toString(8).padStart(4,"0")}, 0600 suggested.
`),n.push({name:o,kb:r.fake/1024}),e.sh.note("swapon",o)};b.swapoff=e=>{let t=_(e);t.swap=(t.swap??[{name:"/swap.img",kb:2*Te}]).filter(n=>n.name!==e.abs(e.args[0]??""))};b["fsck.ext4"]=e=>{let t=e.args.find(o=>o[0]==="/"),n=_(e),s=(t??"").replace("/dev/","");if(n.mounts.some(o=>o.dev===s)&&!e.args.includes("-n"))return e.err(`e2fsck 1.47.0 (5-Feb-2023)
${t} is mounted.
e2fsck: Cannot continue, aborting.
`),8;e.out(`e2fsck 1.47.0 (5-Feb-2023)
${t}: clean, 11812/6553600 files, 512004/26214400 blocks
`),e.sh.note("fsck",s)};b.fsck=b["fsck.ext4"];function Ht(e){let t={},n=e.tryGet("/etc/netplan"),s=null;for(let r of[...n?.c?.keys()??[]].sort()){if(!/\.yaml$/.test(r))continue;let i=[],a=null;for(let[l,d]of n.c.get(r).data.split(`
`).entries()){if(/\t/.test(d)){s=`/etc/netplan/${r}:${l+1}:1: Invalid YAML: tabs are not allowed for indent:
${d}
^`;break}let u=d.replace(/#.*/,"");if(!u.trim())continue;let p=u.search(/\S/);for(;i.length&&i.at(-1)[0]>=p&&!(u.trim()[0]==="-"&&i.at(-1)[0]===p);)i.pop();let f=/^\s*(-\s+)?([\w.-]+):\s*(.*)$/.exec(u),c=/^\s*-\s+(\S.*)$/.exec(u),m=i.map(h=>h[1]).join(".");if(c&&!f){(t[m]??=[]).push(c[1].trim().replace(/["']/g,""));continue}if(!f){s=`/etc/netplan/${r}:${l+1}:${p+1}: Invalid YAML: did not find expected key:
${d}
${" ".repeat(p)}^`;break}if(f[3]==="")i.push([p+(f[1]?.length??0),f[2]]);else{let h=f[3].trim().replace(/^["']|["']$/g,""),y=[...i.map($=>$[1]),f[2]].join(".");t[y]=/^\[.*\]$/.test(h)?h.slice(1,-1).split(",").map($=>$.trim().replace(/["']/g,"")):h,f[1]&&!i.some($=>$[0]>p)&&i.push([p+1,""])}}}let o={};for(let[r,i]of Object.entries(t)){let a=/^network\.ethernets\.([\w]+)\.(.*)$/.exec(r);if(!a)continue;let l=o[a[1]]??={};a[2]==="addresses"?l.addr=[].concat(i):a[2]==="nameservers.addresses"?l.dns=[].concat(i):a[2]==="dhcp4"?l.dhcp=i==="true"||i==="yes":/routes.*via$/.test(a[2])?l.gw=i:/routes.*to$/.test(a[2])?l.to=i:a[2]==="gateway4"&&(l.gw=i)}return{I:o,err:s}}var cn=e=>e.nics,pn=(e,t)=>{let{I:n,err:s}=Ht(e.vfs);if(s)return s;for(let[o,r]of Object.entries(n)){for(let a of r.addr??[])if(!/^\d+\.\d+\.\d+\.\d+\/\d+$/.test(a))return`/etc/netplan: address '${a}' is missing /prefixlength`;let i=cn(t).find(a=>a.name===o);i&&(i.addr=r.dhcp?i.dhcp??i.addr:r.addr??[],i.up=!0),r.gw&&(t.gw=r.gw),r.dns&&(t.dns=r.dns)}return null},fn=e=>!e.gw||e.gw===e.goodgw,jt=b.ip,_t=b.ping;b.netplan=async e=>{let t=_(e),[n]=e.args;if(!t.nics)throw new V("netplan: this server is not managed by netplan");if(n==="get"){for(let i of[...e.vfs.get("/etc/netplan").c.keys()])e.out(e.vfs.read("/etc/netplan/"+i,e.who));return 0}if(!["apply","try","generate","status"].includes(n))throw new V(`usage: /usr/sbin/netplan  [-h] [--debug]  ...

Network configuration in YAML

  apply     use the new settings now
  try       use them, and go back by itself if you do not confirm
  generate  only check the files
  get       show them`);if(!G(e))return e.err(`Permission denied: you must be root.
`),1;let{err:s}=Ht(e.vfs);if(s)return e.err(s+`
`),e.sh.note("netplan-error"),78;if(n==="generate")return e.sh.note("netplan","generate"),0;let o={nics:structuredClone(t.nics),gw:t.gw,dns:t.dns},r=pn(e,t);if(r)return Object.assign(t,o),e.err(r+`
`),78;n==="try"&&(await e.term.ask(`Do you want to keep these settings?

Press ENTER before the timeout to accept the new configuration

Changes will revert in 120 seconds `)?Object.assign(t,o):e.out(`Configuration accepted.
`)),e.sh.note("netplan",n)};b.ip=e=>{let t=_(e);if(!t?.nics)return jt(e);let n=e.args.filter(l=>l[0]!=="-"),s=e.args.some(l=>/^-br/.test(l)),[o,r]=n,i=[{name:"lo",addr:["127.0.0.1/8"],up:!0,mac:"00:00:00:00:00:00"},...t.nics],a=l=>l.replace(/\d+\/\d+$/,"255");if(/^a/.test(o??"")){if(["add","del"].includes(r)){if(!G(e))return e.err(`RTNETLINK answers: Operation not permitted
`),2;let d=t.nics.find(u=>u.name===n[n.indexOf("dev")+1]);return d?(r==="add"?d.addr=[...d.addr??[],n[2]]:d.addr=d.addr.filter(u=>u!==n[2]),e.sh.note("ip-"+r,n[2]),0):(e.err(`Cannot find device "${n[n.indexOf("dev")+1]??""}"
`),1)}let l=n.find(d=>i.some(u=>u.name===d));return e.out(i.filter(d=>!l||d.name===l).map((d,u)=>s?`${ke(d.name,16)} ${ke(d.name==="lo"?"UNKNOWN":d.up?"UP":"DOWN",14)} ${(d.addr??[]).join(" ")} 
`:`${i.indexOf(d)+1}: ${d.name}: <${d.name==="lo"?"LOOPBACK,UP,LOWER_UP":d.up?"BROADCAST,MULTICAST,UP,LOWER_UP":"BROADCAST,MULTICAST"}> mtu ${d.name==="lo"?65536:1500} qdisc ${d.up?"fq_codel":"noop"} state ${d.name==="lo"?"UNKNOWN":d.up?"UP":"DOWN"} group default qlen 1000
    link/${d.name==="lo"?"loopback":"ether"} ${d.mac} brd ff:ff:ff:ff:ff:ff
${(d.addr??[]).map(p=>`    inet ${p}${d.name==="lo"?"":" brd "+a(p)} scope ${d.name==="lo"?"host":"global"} ${d.name}
       valid_lft forever preferred_lft forever
`).join("")}`).join("")),e.sh.note("ip-a"),0}if(/^r/.test(o??"")){if(r==="add"||r==="replace"||r==="del"){if(!G(e))return e.err(`RTNETLINK answers: Operation not permitted
`),2;let l=n[n.indexOf("via")+1];return n[2]==="default"&&(t.gw=r==="del"?null:l),e.sh.note("ip-route",t.gw??""),0}return e.out((t.gw?`default via ${t.gw} dev eth0 proto static 
`:"")+t.nics.filter(l=>l.up).flatMap(l=>(l.addr??[]).map(d=>`${d.replace(/\d+\/(\d+)$/,"0/$1")} dev ${l.name} proto kernel scope link src ${d.split("/")[0]} 
`)).join("")),e.sh.note("ip-r"),0}if(/^l/.test(o??"")&&r==="set"){if(!G(e))return e.err(`RTNETLINK answers: Operation not permitted
`),2;let l=t.nics.find(d=>n.includes(d.name));return l&&(l.up=n.includes("up")),0}return jt(e)};var ft=e=>{let t=_(e);return!t?.dns||t.dns.includes(t.gooddns)};for(let e of["dig","host","nslookup","curl","wget","ssh"]){let t=b[e];b[e]=n=>{if(ft(n))return t(n);let o=(n.args.find(i=>/[a-z]/i.test(i)&&i[0]!=="-"&&i[0]!=="+")??"").replace(/^\w+:\/\//,"").replace(/^.*@/,"").split(/[/:]/)[0],r=(n.vfs.tryGet("/etc/hosts")?.data??"").split(`
`).some(i=>i.replace(/#.*/,"").split(/\s+/).slice(1).includes(o));return/^[\d.]+$/.test(o)||r&&!["dig","host","nslookup"].includes(e)||o==="localhost"?t(n):e==="dig"?(n.out(`;; communications error to ${_(n).dns[0]}#53: timed out

; <<>> DiG 9.18.28 <<>> ${o}
;; no servers could be reached
`),9):(n.err({curl:`curl: (6) Could not resolve host: ${o}
`,wget:`wget: unable to resolve host address '${o}'
`,host:`;; connection timed out; no servers could be reached
`,nslookup:`;; connection timed out; no servers could be reached
`,ssh:`ssh: Could not resolve hostname ${o}: Temporary failure in name resolution
`}[e]),n.sh.note("dns-failed",o),1)}}b.ping=async e=>{let t=_(e);if(!t?.nics)return _t(e);let n=e.args.filter(a=>a[0]!=="-").find(a=>/[.a-z]/.test(a))??"",s=/^[\d.]+$/.test(n),o=(e.vfs.tryGet("/etc/hosts")?.data??"").split(`
`).map(a=>a.replace(/#.*/,"").trim().split(/\s+/)).find(a=>a.slice(1).includes(n));if(!s&&!o&&!ft(e))return e.err(`ping: ${n}: Temporary failure in name resolution
`),e.sh.note("dns-failed",n),2;let r=s?n:o?.[0]??e.sh.net.dns?.[n],i=r&&(r.startsWith("127.")||t.nics.some(a=>a.up&&(a.addr??[]).some(l=>l.split(".").slice(0,3).join(".")===r.split(".").slice(0,3).join("."))));return r&&!i&&!fn(t)?(e.out(`PING ${n} (${r}) 56(84) bytes of data.
`),await e.wait(300),e.out(`From ${t.nics[0].addr[0].split("/")[0]} icmp_seq=1 Destination Host Unreachable

--- ${n} ping statistics ---
1 packets transmitted, 0 received, +1 errors, 100% packet loss, time 0ms
`),1):(o&&e.sh.net.dns&&(e.sh.net.dns[n]??=r),_t(e))};b.resolvectl=e=>{let t=_(e),[n,s]=e.args;if(n==="query"){if(!ft(e))return e.err(`${s}: resolve call failed: All attempts to contact name servers or networks failed
`),1;let o=e.sh.net.dns?.[s];return o?(e.out(`${s}: ${o}  -- link: eth0
`),0):(e.err(`${s}: resolve call failed: Name '${s}' not found
`),1)}e.out(`Global
         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported
  resolv.conf mode: stub

Link 2 (eth0)
    Current Scopes: DNS
Current DNS Server: ${t?.dns?.[0]??"10.20.4.2"}
       DNS Servers: ${(t?.dns??["10.20.4.2"]).join(" ")}
        DNS Domain: harbourline.lab
`),e.sh.note("resolvectl")};var Ut={ssh:22,openssh:22,http:80,https:443,"nginx http":80,smtp:25,"nginx full":"80,443"};b.ufw=async e=>{let t=_(e),n=t.fw??={on:!1,inn:"deny",out:"allow",rules:[]},s=e.args.join(" ").replace(/^--force\s+/,"").trim();if(!G(e))return e.err(`ERROR: You need to be root to run this script
`),1;let o,r=l=>[l.to,l.act+(l.v6,""),l.from];if(/^status/.test(s))return n.on?(e.out(`Status: active
${/verbose/.test(s)?`Logging: on (low)
Default: ${n.inn} (incoming), ${n.out} (outgoing), disabled (routed)
New profiles: skip
`:""}
`+(n.rules.length?xe([.../numbered/.test(s)?[["     To","Action","From"],["     --","------","----"]]:[["To","Action","From"],["--","------","----"]],...n.rules.map((l,d)=>{let u=r(l);return[(/numbered/.test(s)?`[${F(d+1,2)}] `:"")+ke(u[0],26),ke(u[1],11),u[2]]})]):"")),e.sh.note("ufw-status"),0):(e.out(`Status: inactive
`),0);if(s==="enable"){let l=n.rules.some(d=>/^22(\/tcp)?$/.test(d.to)&&/ALLOW|LIMIT/.test(d.act));if(e.sh.frames.length||e.tty){let d=/--force/.test(e.args.join(" "))?"y":await e.term.ask("Command may disrupt existing ssh connections. Proceed with operation (y|n)? ");if(!/^y/i.test(d))return e.out(`Aborted
`),0}return n.on=!0,e.out(`Firewall is active and enabled on system startup
`),e.sh.note("ufw-on",l?"safe":"locked"),0}if(s==="disable")return n.on=!1,e.out(`Firewall stopped and disabled on system startup
`),0;if(s==="reset")return t.fw=null,e.out(`Resetting all rules to installed defaults.
`),0;if(o=/^default (allow|deny|reject)(?: (incoming|outgoing))?$/.exec(s))return n[o[2]==="outgoing"?"out":"inn"]=o[1],e.out(`Default ${o[2]??"incoming"} policy changed to '${o[1]}'
(be sure to update your rules accordingly)
`),0;if(o=/^delete (\d+)$/.exec(s)){let l=n.rules[o[1]-1];return l?(/^y/i.test(await e.term.ask(`Deleting:
 ${l.act.toLowerCase().replace(" in","")} ${l.to}
Proceed with operation (y|n)? `))&&(n.rules.splice(o[1]-1,1),e.out(`Rule deleted
`),e.sh.note("ufw-rule")),0):(e.err("ERROR: Could not find rule '"+o[1]+`'
`),1)}let i=/^delete /.test(s),a=s.replace(/^delete /,"");if(o=/^(allow|deny|reject|limit)(?: in)?\s+(?:from (\S+)(?: to any)?(?: port (\d+))?(?: proto (\w+))?|"?([\w ]+?|\d+(?:\/\w+)?)"?)$/i.exec(a)){let l=o[2]?o[3]?o[3]+(o[4]?"/"+o[4]:""):"Anywhere":o[5],d=String(l).toLowerCase();if(Ut[d])l=Ut[d]+"/tcp";else if(!/^\d+(\/(tcp|udp))?$|^Anywhere$/.test(l))return e.err("ERROR: Could not find a profile matching '"+l+`'
`),1;let u={to:String(l),act:o[1].toUpperCase()+" IN",from:o[2]&&o[2]!=="any"?o[2]:"Anywhere"};if(i){let p=n.rules.findIndex(f=>f.to.replace("/tcp","")===u.to.replace("/tcp","")&&f.act===u.act&&f.from===u.from);if(p<0)return e.out(`Could not delete non-existent rule
`),1;n.rules.splice(p,1),e.out(`Rule deleted
`)}else n.rules.some(p=>p.to===u.to&&p.act===u.act&&p.from===u.from)?e.out(`Skipping adding existing rule
`):(n.rules.push(u),e.out(n.on?`Rule added
`:`Rules updated
`));return e.sh.note("ufw-rule"),0}return e.err(`ERROR: Invalid syntax

Usage: ufw COMMAND

 enable, disable, status [verbose|numbered], allow PORT, deny PORT, limit PORT,
 allow from ADDRESS to any port PORT, delete RULE|NUMBER, default deny incoming
`),1};var mn={"kernel.hostname":"","kernel.kptr_restrict":"1","kernel.dmesg_restrict":"1","kernel.randomize_va_space":"2","net.ipv4.ip_forward":"0","net.ipv4.conf.all.accept_redirects":"1","net.ipv4.conf.all.rp_filter":"2","net.ipv4.tcp_syncookies":"1","net.ipv4.icmp_echo_ignore_broadcasts":"1","vm.swappiness":"60","vm.overcommit_memory":"0","fs.file-max":"9223372036854775807","fs.protected_symlinks":"1","fs.suid_dumpable":"2"};b.sysctl=e=>{let t=_(e),n=t.ctl??={...mn,"kernel.hostname":e.sh.host},[s,o]=I(e,"awnp",{all:"a",write:"w",system:"S",load:"p"}),r=(a,l)=>a in n?(n[a]=l,e.out(`${a} = ${l}
`),0):(e.err(`sysctl: cannot stat /proc/sys/${a.replace(/\./g,"/")}: No such file or directory
`),1);if(s.a)return e.out(Object.keys(n).sort().map(a=>`${a} = ${n[a]}
`).join("")),e.sh.note("sysctl","a"),0;if(s.S||s.p){if(!G(e))return e.err(`sysctl: permission denied
`),1;let a=s.S?[...[...e.vfs.tryGet("/etc/sysctl.d")?.c?.keys()??[]].sort().map(l=>"/etc/sysctl.d/"+l),"/etc/sysctl.conf"]:[e.abs(o[0]??"/etc/sysctl.conf")];for(let l of a){let d=e.vfs.tryGet(l)?.data;if(d!=null){s.S&&e.out(`* Applying ${l} ...
`);for(let u of d.split(`
`)){let p=/^\s*([\w.]+)\s*=\s*(\S+)/.exec(u);p&&u.trim()[0]!=="#"&&r(p[1],p[2])}}}return e.sh.note("sysctl","load"),0}let i=0;for(let a of o){let l=/^([\w.]+)=(.*)$/.exec(a);if(l){if(!G(e)){e.err(`sysctl: permission denied on key "${l[1]}"
`),i=1;continue}i=r(l[1],l[2])||i,e.sh.note("sysctl","w")}else a in n?e.out(s.n?n[a]+`
`:`${a} = ${n[a]}
`):(e.err(`sysctl: cannot stat /proc/sys/${a.replace(/\./g,"/")}: No such file or directory
`),i=1)}return i};var dt={ext4:[1138688,2],jbd2:[208896,1,"ext4"],virtio_net:[118784,0],virtio_blk:[40960,3],nf_tables:[385024,120],usb_storage:[90112,0],floppy:[131072,0],pcspkr:[12288,0]};b.lsmod=e=>{let t=_(e).mods??={...dt};e.out(`Module                  Size  Used by
`+Object.entries(t).map(([n,[s,o,r]])=>`${ke(n,20)} ${F(s,8)}  ${o}${r?" "+r:""}
`).join("")),e.sh.note("lsmod")};b.modprobe=e=>{let t=_(e).mods??={...dt},[n,s]=I(e,"rv");if(!G(e))return e.err(`modprobe: ERROR: could not ${n.r?"remove":"insert"} '${s[0]}': Operation not permitted
`),1;let o=s[0];if(n.r)return t[o]?t[o][1]?(e.err(`modprobe: FATAL: Module ${o} is in use.
`),1):(delete t[o],e.sh.note("mod-out",o),0):(e.err(`modprobe: FATAL: Module ${o} is not loaded.
`),1);if(t[o])return 0;if([...e.vfs.tryGet("/etc/modprobe.d")?.c?.values()??[]].some(i=>new RegExp(`^install ${o} /bin/(false|true)`,"m").test(i.data)))return e.err(`modprobe: ERROR: ../libkmod/libkmod-module.c:1047 command_do() Error running install command '/bin/false' for module ${o}: retcode 1
modprobe: ERROR: could not insert '${o}': Invalid argument
`),e.sh.note("mod-blocked",o),1;if(!{...dt,dccp:1,sctp:1,cramfs:1,wireguard:1}[o])return e.err(`modprobe: FATAL: Module ${o} not found in directory /lib/modules/6.8.0-49-generic
`),1;t[o]=[94208,0],e.sh.note("mod-in",o)};b.rmmod=e=>b.modprobe({...e,args:["-r",...e.args]});b.modinfo=e=>{let t=e.args[0];e.out(`filename:       /lib/modules/6.8.0-49-generic/kernel/${t}.ko.zst
license:        GPL
description:    ${{usb_storage:"USB Mass Storage driver for Linux",ext4:"Fourth Extended Filesystem",floppy:"Floppy disk driver",wireguard:"WireGuard secure network tunnel"}[t]??t}
name:           ${t}
vermagic:       6.8.0-49-generic SMP preempt mod_unload
`)};b["update-grub"]=e=>{if(!G(e))return e.err(`grub-mkconfig: You must run this as root
`),1;let t=e.vfs.tryGet("/etc/default/grub")?.data??"",n=o=>new RegExp(`^${o}=["']?([^"'\\n]*)`,"m").exec(t)?.[1]??"";e.err(`Sourcing file \`/etc/default/grub'
Generating grub configuration file ...
Found linux image: /boot/vmlinuz-6.8.0-49-generic
Found initrd image: /boot/initrd.img-6.8.0-49-generic
Found linux image: /boot/vmlinuz-6.8.0-48-generic
Found initrd image: /boot/initrd.img-6.8.0-48-generic
done
`),e.vfs.put("/boot/grub/grub.cfg",{data:`# DO NOT EDIT THIS FILE. It is made by update-grub from /etc/default/grub
set timeout=${n("GRUB_TIMEOUT")}
menuentry 'Ubuntu' {
	linux /boot/vmlinuz-6.8.0-49-generic root=UUID=3f0c8a52-91d7-4c1e-8b5a-6e2f1d0a7c44 ro ${n("GRUB_CMDLINE_LINUX_DEFAULT")}
	initrd /boot/initrd.img-6.8.0-49-generic
}
menuentry 'Ubuntu, with Linux 6.8.0-48-generic' {
	linux /boot/vmlinuz-6.8.0-48-generic root=UUID=3f0c8a52-91d7-4c1e-8b5a-6e2f1d0a7c44 ro
}
`,mode:292}),e.sh.note("update-grub")};var Bt=e=>{let t=_(e),n=e.sh.procs.list,s=n.reduce((i,a)=>i+a.cpu,0)/100,o=n.filter(i=>i.stat[0]==="D").length,r=s+o+.08;return[r,t?.load5??r*.96,t?.load15??r*.9]},hn=b.uptime;b.uptime=e=>{if(!_(e)?.perf)return hn(e);e.out(` ${se("%T",e.sh.now())} up 41 days,  6:12,  2 users,  load average: ${Bt(e).map(t=>t.toFixed(2)).join(", ")}
`)};var mt=e=>{let n=38e4+e.sh.procs.list.reduce((r,i)=>r+i.rss,0),s=4001280,o=Math.max(12e4,Math.min(1139316,s-n-9e4));return{tot:s,used:Math.min(n,s-6e4),cache:o,free:Math.max(41e3,s-n-o),sw:_(e).swused??0}},gn=b.free;b.free=e=>{if(!_(e)?.perf)return gn(e);let[t]=I(e,"hmgbs:"),n=t.h?o=>Q(o*1024).replace(/([KMG])$/,"$1i"):t.m?o=>Math.round(o/1024):t.g?o=>Math.round(o/1048576):o=>o,s=mt(e);e.out(`               total        used        free      shared  buff/cache   available
Mem:    ${[s.tot,s.used,s.free,21044,s.cache,s.free+Math.round(s.cache*.8)].map(o=>F(n(o),12)).join("")}
Swap:   ${[2097148,s.sw,2097148-s.sw].map(o=>F(n(o),12)).join("")}
`)};Et.get=e=>{let t=e.sh.procs.list.filter(n=>n.stat[0]==="D").length;return{l:Bt(e),m:mt(e),wa:t?Math.min(60,22*t+14):.1}};var je=(e,t=.08)=>Math.max(0,e*(1+(Math.random()-.5)*t));b.vmstat=async e=>{let[t="1",n=t==="1"&&!e.args.length?"1":"5"]=e.args.filter(o=>/^\d+$/.test(o)),s=e.args.length?+n:1;e.out(`procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
`);for(let o=0;o<s;o++){let r=e.sh.procs.list,i=mt(e),a=Math.min(100,r.reduce((c,m)=>c+m.cpu,0)/4),l=r.filter(c=>c.stat[0]==="D").length,d=r.reduce((c,m)=>c+(m.wr??0),0),u=l?Math.min(60,22*l+14):0,p=Math.round(Math.min(a*.85,100-u)),f=Math.round(Math.min(a*.15+1,100-u-p));e.out(` ${F(Math.max(1,Math.round(a/25)),1)}  ${l} ${F(i.sw,6)} ${F(i.free,6)} ${F(18204,6)} ${F(i.cache,6)} ${F(i.sw?180:0,4)} ${F(i.sw?412:0,4)} ${F(Math.round(je(d*.1+4)),5)} ${F(Math.round(je(d+20)),5)} ${F(Math.round(je(900)),4)} ${F(Math.round(je(1800)),4)} ${F(p,2)} ${F(f,2)} ${F(Math.max(0,100-p-f-u),2)} ${F(u,2)}  0  0
`),o<s-1&&await e.wait(+t*1e3)}e.sh.note("vmstat")};b.iostat=e=>{let t=e.sh.procs.list,n={};for(let o of t)o.wr&&(n[o.disk,o.dev??"vdb"]=(n[o.dev??"vdb"]??0)+o.wr);let s=t.filter(o=>o.stat[0]==="D").length;e.out(`Linux 6.8.0-49-generic (${e.sh.host}) 	${se("%m/%d/%Y",e.sh.now())} 	_x86_64_	(4 CPU)

avg-cpu:  %user   %nice %system %iowait  %steal   %idle
          ${F((s?6.1:3.2).toFixed(2),5)}    0.00    1.84   ${F((s?38.4:.3).toFixed(2),5)}    0.00   ${F((s?53.66:94.66).toFixed(2),5)}

`+xe([["Device","r/s","rkB/s","w/s","wkB/s","w_await","%util"],...(_(e)?.disks??[]).map(o=>{let r=n[o.name]??14;return[o.name,r>1e3?"3.10":"0.42","18.20",(r/118).toFixed(2),je(r).toFixed(2),r>1e3?"91.40":"0.88",r>1e3?"98.70":"0.60"]})],[1,2,3,4,5,6])+`
`),e.sh.note("iostat")};b.iotop=e=>{if(!G(e))return e.err(`Netlink error: Operation not permitted (os error 1)

The Linux Taskstats interface needs root. Try: sudo iotop -bon1
`),1;let t=e.sh.procs.list.filter(n=>n.wr).sort((n,s)=>s.wr-n.wr);e.out(`Total DISK READ:         0.00 B/s | Total DISK WRITE:  ${Q(t.reduce((n,s)=>n+s.wr,0)*1024)}/s
    TID  PRIO  USER     DISK READ  DISK WRITE  COMMAND
${t.map(n=>`${F(n.pid,7)} be/4 ${ke(n.user.slice(0,8),8)}  0.00 B/s ${F(Q(n.wr*1024)+"/s",11)}  ${n.cmd}
`).join("")}`),e.sh.note("iotop")};b.nproc=e=>{e.out(`4
`),e.sh.note("nproc")};b.renice=e=>{let t=e.args.filter(r=>!["-n","-p","--priority"].includes(r)),n=+t[0],s=0,o=t[1]==="-u"?e.sh.procs.list.filter(r=>r.user===t[2]).map(r=>r.pid):t.slice(1);if(Number.isNaN(n)||!o.length)throw new V("Usage: renice [-n] priority [-p] pid...   or   renice [-n] priority -u user");for(let r of o){let i=e.sh.procs.get(r);if(!i){e.err(`renice: failed to get priority for ${r} (process ID): No such process
`),s=1;continue}if(!G(e)&&(i.user!==e.who.name||n<i.ni)){e.err(`renice: failed to set priority for ${i.pid} (process ID): ${i.user!==e.who.name?"Operation not permitted":"Permission denied"}
`),s=1;continue}e.out(`${i.pid} (process ID) old priority ${i.ni}, new priority ${n}
`),i.ni=n}return s};b.ionice=async e=>{let[t,n]=I(e,"c:n:p:",{"class:":"c","pid:":"p"},{stopAtFirst:!0});if(!t.p&&!n.length)return e.out(`none: prio 4
`),0;if(!t.p)return e.sh.invoke(n,e.io);let s=e.sh.procs.get(t.p);if(!s)return e.err(`ionice: ioprio_get failed: No such process
`),1;if(t.c===void 0&&t.n===void 0)return e.out(s.idle?`idle
`:`none: prio 4
`),0;if(!G(e)&&s.user!==e.who.name)return e.err(`ionice: ioprio_set failed: Operation not permitted
`),1;(t.c==="3"||t.c==="idle")&&(s.idle=!0,s.wr=Math.round((s.wr??0)*.08),s.stat="S"),e.sh.note("ionice",s.name)};b.strace=async e=>{let[t,n]=I(e,"p:fe:tTc");if(!t.p&&!n.length)throw new V(`strace: must have PROG [ARGS] or -p PID
Try 'strace -h' for more information.`);if(t.p){let o=e.sh.procs.get(t.p);if(!o)return e.err(`strace: attach: ptrace(PTRACE_SEIZE, ${t.p}): No such process
`),1;if(!G(e)&&o.user!==e.who.name)return e.err(`strace: attach: ptrace(PTRACE_SEIZE, ${t.p}): Operation not permitted
`),1;e.err(`strace: Process ${t.p} attached
`),e.sh.note("strace",o.name);let r=o.trace??["epoll_wait(8, [], 512, 5000) = 0"];try{for(let i=0;i<400;i++)e.err(r[i%r.length]+`
`),await e.wait(o.trace?450:900)}finally{e.err(`strace: Process ${t.p} detached
`)}return 0}e.err(`execve("/usr/bin/${n[0]}", ["${n.join('", "')}"], 0x7ffd /* 24 vars */) = 0
openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3
openat(AT_FDCWD, "/lib/x86_64-linux-gnu/libc.so.6", O_RDONLY|O_CLOEXEC) = 3
`);for(let o of n.slice(1))o[0]!=="-"&&e.err(`openat(AT_FDCWD, "${o}", O_RDONLY) = ${e.vfs.exists(e.abs(o))?3:"-1 ENOENT (No such file or directory)"}
`);e.sh.note("strace",n[0]);let s=await e.sh.invoke(n,e.io);return e.err(`exit_group(${s}) = ?
+++ exited with ${s} +++
`),s};b.ulimit=e=>{let t=e.args.join(" "),n=e.sh.ul??={n:1024},s=/-n (\d+)/.exec(t);if(s)return n.n=+s[1],0;/-n/.test(t)?e.out(n.n+`
`):/-a/.test(t)?e.out(`core file size              (blocks, -c) 0
open files                          (-n) ${n.n}
max user processes                  (-u) 15489
stack size                  (kbytes, -s) 8192
virtual memory              (kbytes, -v) unlimited
`):e.out(`unlimited
`)};b.auditctl=e=>{let t=_(e),[n]=I(e,"w:p:k:lDW:");if(!G(e))return e.err(`You must be root to run this program.
`),4;let s=t.audit??=[];if(n.l)return e.out(s.length?s.map(o=>`-w ${o.path} -p ${o.p} -k ${o.k}
`).join(""):`No rules
`),0;if(n.D)return t.audit=[],e.out(`No rules
`),0;if(n.w)return s.push({path:n.w,p:n.p??"rwxa",k:n.k??"(null)"}),e.sh.note("audit-rule",n.w),0;throw new V(`usage: auditctl [options]
    -w path      watch a file
    -p [r|w|x|a] which kinds of access
    -k key       a name to search for later
    -l           list the rules`)};b.augenrules=e=>{let t=_(e);if(!G(e))return e.err(`You must be root.
`),1;t.audit=[];for(let[n,s]of[...e.vfs.tryGet("/etc/audit/rules.d")?.c??[]].sort())if(n.endsWith(".rules"))for(let o of s.data.split(`
`)){let r=/^\s*-w\s+(\S+)(?:\s+-p\s+(\w+))?(?:\s+-k\s+(\S+))?/.exec(o);r&&t.audit.push({path:r[1],p:r[2]??"rwxa",k:r[3]??"(null)"})}e.out(`enabled 1
failure 1
pid 688
rate_limit 0
backlog_limit 8192
lost 0
`),e.sh.note("augenrules",t.audit.length)};b.ausearch=e=>{let t=_(e),[n]=I(e,"k:if:m:",{"key:":"k","file:":"f","message:":"m",interpret:"i"},{code:1});if(!G(e))return e.err(`Error opening config file (Permission denied)
`),1;let s=(t.auditlog??[]).filter(o=>(!n.k||o.k===n.k)&&(!n.f||o.path.includes(n.f)));if(!s.length)return e.out(`<no matches>
`),1;e.out(s.map(o=>`----
time->${se("%a %b %e %H:%M:%S %Y",o.t)}
type=PATH msg=audit(${Math.floor(o.t/1e3)}.214:${o.n}): item=0 name="${o.path}" nametype=NORMAL
type=SYSCALL msg=audit(${Math.floor(o.t/1e3)}.214:${o.n}): arch=x86_64 syscall=openat success=yes comm="${o.comm}" exe="${o.exe}" uid=${n.i?o.user:o.uid} auid=${n.i?o.auid:o.auidn} key="${o.k}"
`).join("")),e.sh.note("ausearch",n.k??"")};function Wt(e){e.on((t,n)=>{let s=e.sys;for(let o of s?.audit??[])if(n===o.path||n.startsWith(o.path+"/")){let r=s.auditlog??=[];if(r.at(-1)?.path===n&&r.at(-1).t>s.now()-400)continue;let i=s.w.sh?.user?.name??"root";r.push({t:s.now(),path:n,k:o.k,n:880+r.length,comm:e.by??{write:"tee",meta:"chmod",remove:"rm",move:"mv"}[t]??"bash",exe:e.by?"/usr/sbin/"+e.by:"/usr/bin/bash",user:i,uid:s.users[i]?.uid??0,auid:s.w.sh?.frames?.[0]?.user?.name??"learner",auidn:1e3})}})}b["fail2ban-client"]=e=>{let t=_(e);if(!G(e))return e.err(` ERROR  Permission denied to socket: /var/run/fail2ban/fail2ban.sock, (you must be root)
`),255;if(!t.isActive("fail2ban.service"))return e.err(` ERROR  Failed to access socket path: /var/run/fail2ban/fail2ban.sock. Is fail2ban running?
`),255;let n=t.jails??={},s=(e.vfs.tryGet("/etc/fail2ban/jail.local")?.data??"")+`
`+[...e.vfs.tryGet("/etc/fail2ban/jail.d")?.c?.values()??[]].map(u=>u.data).join(`
`),o=/\[sshd\][^[]*enabled\s*=\s*true/.test(s),r=+(/maxretry\s*=\s*(\d+)/.exec(s)?.[1]??5);if(o&&!n.sshd){let u={};for(let p of t.journal){let f=/Failed password .* from (\S+)/.exec(p.msg);f&&(u[f[1]]=(u[f[1]]??0)+1)}n.sshd={fail:Object.values(u).reduce((p,f)=>p+f,0),ban:Object.keys(u).filter(p=>u[p]>=r)}}o||delete n.sshd;let[i,a,l,d]=e.args;if(i==="status"&&!a)return e.out(`Status
|- Number of jail:	${Object.keys(n).length}
\`- Jail list:	${Object.keys(n).join(", ")}
`),0;if(i==="status")return n[a]?(e.out(`Status for the jail: ${a}
|- Filter
|  |- Currently failed:	2
|  |- Total failed:	${n[a].fail}
|  \`- Journal matches:	_SYSTEMD_UNIT=sshd.service + _COMM=sshd
\`- Actions
   |- Currently banned:	${n[a].ban.length}
   |- Total banned:	${n[a].ban.length}
   \`- Banned IP list:	${n[a].ban.join(" ")}
`),e.sh.note("jail",a),0):(e.err(`Sorry but the jail '${a}' does not exist
`),255);if(i==="set"&&(l==="unbanip"||l==="banip")){let u=n[a]?.ban??[];return l==="banip"?u.includes(d)||u.push(d):n[a].ban=u.filter(p=>p!==d),e.out(`1
`),e.sh.note(l,d),0}return i==="reload"?(delete n.sshd,e.out(`OK
`),0):(e.err(`Usage: fail2ban-client status [JAIL] | set JAIL unbanip IP | reload
`),255)};b.telnet=e=>{let[t,n="23"]=e.args.filter(i=>i[0]!=="-");if(!t)throw new V("Usage: telnet HOST [PORT]");let s=["localhost","127.0.0.1",e.sh.host].includes(t),o=s?"127.0.0.1":e.sh.net.dns?.[t]??t;if(e.out(`Trying ${o}...
`),!(s?e.sh.net:e.sh.net.remote?.[t]?.net)?.listen?.some(i=>i.port===+n))return e.err(`telnet: Unable to connect to remote host: Connection refused
`),1;e.out(`Connected to ${t}.
Escape character is '^]'.
`),+n==23?e.out(`Ubuntu 24.04.1 LTS

${e.sh.host} login: 
[simulation] From here on, everybody on the network could read your name and your password.
`):+n==22&&e.out(`SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5
`),e.out(`Connection closed by foreign host.
`),e.sh.note("telnet",n)};var Ft=[["Services","Login services without encryption","An old login service without encryption is running (telnet)",e=>e.isActive("telnetd.service")],["Services","Services that a server does not need","The printing service runs on a server",e=>e.isActive("cups.service")],["File permissions","Programs with the SUID bit","Unknown program with the SUID bit in /usr/local or /opt",(e,t)=>["/usr/local","/opt"].some(n=>[...t.descend(n,null)].some(s=>s.node.t==="f"&&s.node.mode&2048))],["File permissions","Files that everybody can change","A file in /etc, /opt or /usr/local can be changed by everybody",(e,t)=>["/etc","/opt","/usr/local"].some(n=>[...t.descend(n,null)].some(s=>s.node.t==="f"&&s.node.mode&2))],["SSH","Login as root","root may log in (PermitRootLogin)",e=>String(e.sshd?.permitrootlogin??"yes")!=="no"],["Banners","Legal notice before the login","No legal notice before the login (Banner)",e=>!e.sshd?.banner||e.sshd.banner==="none"],["Accounts","Length of new passwords","Short passwords are allowed (pwquality minlen)",(e,t)=>!(+(/^\s*minlen\s*=\s*(\d+)/m.exec(t.tryGet("/etc/security/pwquality.conf")?.data??"")?.[1]??8)>=12)],["Logging","Watching important files","Nobody watches the important files (auditd rules)",e=>!e.audit?.length],["Logging","Protection against guessing","Nothing blocks people who guess passwords (fail2ban)",(e,t)=>!e.isActive("fail2ban.service")||!/\[sshd\][^[]*enabled\s*=\s*true/.test([t.tryGet("/etc/fail2ban/jail.local")?.data,...[...t.tryGet("/etc/fail2ban/jail.d")?.c?.values()??[]].map(n=>n.data)].join(`
`))]];b.lynis=async e=>{let t=_(e);if(e.args[0]!=="audit"||e.args[1]!=="system")return e.out(`Usage: lynis audit system [--quick]

Looks at the whole computer and says what could be safer. It changes nothing.
`),e.args.length?1:0;if(!G(e))return e.err(`This program needs root to see everything: sudo lynis audit system
`),1;let n=Ft.map(([i,a,l,d])=>[i,l,d(t,e.vfs),a]);e.out(`[+] Checking this computer
`);let s="";for(let[i,,a,l]of n)i!==s&&(e.out(`
[+] ${i}
------------------------------------
`),s=i),e.out(`  - ${l.padEnd(46)} [ ${a?$e.red+"WARNING"+$e.r:$e.grn+"OK"+$e.r} ]
`),await e.wait(120);let o=n.filter(i=>i[2]),r=94-o.length*6;e.out(`
================================================================================

  Warnings (${o.length}):
  ----------------------------
${o.map(([,i])=>`  ! ${i}
`).join("")||`  Great, no warnings
`}
  Hardening index : ${r} [${"#".repeat(Math.round(r/5)).padEnd(20)}]
  Tests performed : ${Ft.length}
`),e.sh.note("lynis",r)};b.gpg=async e=>{let[t,n]=I(e,"cdo:r:eab",{symmetric:"c",decrypt:"d","output:":"o",batch:"B","passphrase:":"P",yes:"Y","cipher-algo:":"A",version:"V"});if(t.V)return e.out(`gpg (GnuPG) 2.4.4
`),0;let s=n[0];if(!s||n.length>1)return e.err(`gpg: ${s?"too many arguments":"no file given"}
Usage: gpg -c FILE, or gpg -o NEWFILE -d FILE.gpg
`),2;let o=f=>f.bin?f.data:unescape(encodeURIComponent(f.data));if(t.c){let f=e.vfs.get(e.abs(s),{who:e.who});e.vfs.read(e.abs(s),e.who);let c=t.P;if(!c&&(c=await e.term.ask("Enter passphrase: ",{secret:!0}),c!==await e.term.ask("Repeat passphrase: ",{secret:!0})))return e.err(`gpg: passphrases do not match
`),2;if(!c)return e.err(`gpg: no passphrase given
`),2;let m=[...c].reduce((C,E)=>C*31+E.charCodeAt(0)>>>0,7),h=o(f),y="SIM-GPG1"+String.fromCharCode(m&255,m>>8&255);for(let C=0,E=m;C<h.length;C++)E=E*1103515245+12345>>>0,y+=String.fromCharCode(h.charCodeAt(C)^E>>16&255);let $=e.abs(t.o??s+".gpg");return e.vfs.write($,y+"\0",e.who,{bin:!0,mode:384}),e.sh.note("gpg","locked"),e.sh.note("wrote",$),0}let r=e.vfs.get(e.abs(s),{who:e.who});if(!r.data.startsWith("SIM-GPG1"))return e.err(`gpg: no valid OpenPGP data found.
gpg: decrypt_message failed: Unknown system error
`),2;let a=[...t.P??await e.term.ask("Enter passphrase: ",{secret:!0})].reduce((f,c)=>f*31+c.charCodeAt(0)>>>0,7);if(r.data.charCodeAt(8)!==(a&255)||r.data.charCodeAt(9)!==(a>>8&255))return e.err(`gpg: AES256.CFB encrypted data
gpg: decryption failed: Bad session key
`),2;let l="",d=r.data.slice(10,-1);for(let f=0,c=a;f<d.length;f++)c=c*1103515245+12345>>>0,l+=String.fromCharCode(d.charCodeAt(f)^c>>16&255);e.err(`gpg: AES256.CFB encrypted data
gpg: encrypted with 1 passphrase
`);let u=!/[\x00-\x08\x0e-\x1f]/.test(l),p=u?decodeURIComponent(escape(l)):l;t.o?(e.vfs.write(e.abs(t.o),p,e.who,{bin:!u}),e.sh.note("wrote",e.abs(t.o))):e.out(p),e.sh.note("gpg","opened")};var te=(e,t,n,s="multi-user.target",o)=>`[Unit]
Description=${e}
${o?`Documentation=${o}
`:""}${t?t+`
`:""}
[Service]
${n}
${s?`
[Install]
WantedBy=${s}
`:""}`,Ke=(e,t)=>`[Unit]
Description=${e}

[Timer]
${t}

[Install]
WantedBy=timers.target
`,bn={"ssh.service":[te("OpenBSD Secure Shell server","After=network.target auditd.service",`EnvironmentFile=-/etc/default/ssh
ExecStartPre=/usr/sbin/sshd -t
ExecStart=/usr/sbin/sshd -D $SSHD_OPTS
ExecReload=/usr/sbin/sshd -t
ExecReload=/bin/kill -HUP $MAINPID
KillMode=process
Restart=on-failure
Type=notify`,"multi-user.target","man:sshd(8) man:sshd_config(5)"),802,{id:"sshd",name:"sshd",cmd:"sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups",check:e=>{let t=we(e.vfs)._errors;return t.length?[...t,`/etc/ssh/sshd_config: terminating, ${t.length} bad configuration options`]:null},up:e=>{e.sshd=we(e.vfs),e.listen("ssh.service",!0),e.log("sshd",`Server listening on 0.0.0.0 port ${e.sshd.port}.`,{pid:e.st("ssh.service").pid,unit:"ssh.service"})},ports:e=>[{port:+(e.sshd??we(e.vfs)).port}]}],"nginx.service":[te("A high performance web server and a reverse proxy server","After=network-online.target nss-lookup.target",`Type=forking
PIDFile=/run/nginx.pid
ExecStartPre=/usr/sbin/nginx -t -q
ExecStart=/usr/sbin/nginx -g 'daemon on; master_process on;'
ExecReload=/usr/sbin/nginx -g 'daemon on; master_process on;' -s reload
TimeoutStopSec=5
KillMode=mixed`,"multi-user.target","man:nginx(8)"),934,{name:"nginx",cmd:"nginx: master process /usr/sbin/nginx -g daemon on; master_process on;",workers:2,wcmd:"nginx: worker process",ports:[{port:80}],check:e=>{let t=Ot(e.vfs);return t.length?[...t,"nginx: configuration file /etc/nginx/nginx.conf test failed"]:e.net.listen.find(s=>s.port===80&&s.unit!=="nginx.service"&&s.name!=="nginx")?["nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)","nginx: [emerg] still could not bind()"]:null}}],"cron.service":[te("Regular background program processing daemon","After=remote-fs.target nss-user-lookup.target",`EnvironmentFile=-/etc/default/cron
ExecStart=/usr/sbin/cron -f -P $EXTRA_OPTS
IgnoreSIGPIPE=false
KillMode=process
Restart=on-failure`,"multi-user.target","man:cron(8)"),701,{name:"cron",cmd:"/usr/sbin/cron -f -P",hello:["(CRON) INFO (pidfile fd = 3)","(CRON) INFO (Skipping @reboot jobs -- not system startup)"]}],"rsyslog.service":[te("System Logging Service","",`Type=notify
ExecStart=/usr/sbin/rsyslogd -n -iNONE
StandardOutput=null
Restart=on-failure`,"multi-user.target","man:rsyslogd(8)"),718,{id:"rsyslogd",name:"rsyslogd",user:"syslog",cmd:"/usr/sbin/rsyslogd -n -iNONE"}],"harbour-sync.service":[te("Pulls shipping manifests from the depots","After=network-online.target",`ExecStart=/usr/bin/python3 /opt/harbour-sync/agent.py --config /etc/harbour-sync/sync.conf
Restart=always
RestartSec=5`),1184,{name:"harbour-sync",ports:[{port:8712,addr:"127.0.0.1"}]}],"systemd-journald.service":[te("Journal Service","",`ExecStart=/usr/lib/systemd/systemd-journald
Restart=always`,""),391],"systemd-networkd.service":[te("Network Configuration","","ExecStart=/usr/lib/systemd/systemd-networkd"),588],"systemd-resolved.service":[te("Network Name Resolution","","ExecStart=/usr/lib/systemd/systemd-resolved"),612,{ports:[{port:53,addr:"127.0.0.53",proto:"udp"}]}],"systemd-logind.service":[te("User Login Management","","ExecStart=/usr/lib/systemd/systemd-logind",""),733],"dbus.service":[te("D-Bus System Message Bus","","ExecStart=/usr/bin/dbus-daemon --system",""),706],"systemd-timesyncd.service":[te("Network Time Synchronization","",`ExecStart=/usr/lib/systemd/systemd-timesyncd
Restart=always`),655],"logrotate.service":[te("Rotate log files","",`Type=oneshot
ExecStart=/usr/sbin/logrotate /etc/logrotate.conf`,""),0],"logrotate.timer":[Ke("Daily rotation of log files",`OnCalendar=daily
AccuracySec=1h
Persistent=true`),0,{last:"day"}],"man-db.service":[te("Daily man-db regeneration","",`Type=oneshot
ExecStart=/usr/bin/true`,""),0],"man-db.timer":[Ke("Daily man-db regeneration",`OnCalendar=daily
Persistent=true`),0,{last:"day"}],"fstrim.service":[te("Discard unused blocks","",`Type=oneshot
ExecStart=/usr/bin/true`,""),0],"fstrim.timer":[Ke("Discard unused filesystem blocks once a week",`OnCalendar=weekly
Persistent=true`),0,{last:"week"}],"apt-daily.service":[te("Daily apt download activities","",`Type=oneshot
ExecStart=/usr/bin/true`,""),0],"apt-daily.timer":[Ke("Daily apt download activities",`OnCalendar=*-*-* 6,18:00
Persistent=true`),0,{last:"morning"}],"multi-user.target":[`[Unit]
Description=Multi-User System
`,0],"timers.target":[`[Unit]
Description=Timer Units
`,0],"rescue.target":[`[Unit]
Description=Rescue Mode
`,0]},yn=/journald|logind|dbus/;function vn(){return[{name:"vda",size:"40G",kb:41943040,parts:[{name:"vda1",size:"39.9G",kb:40470732,used:31162464,fs:"ext4",label:"root",uuid:"3f0c8a52-91d7-4c1e-8b5a-6e2f1d0a7c44"},{name:"vda14",size:"4M",kb:4096},{name:"vda15",size:"106M",kb:106832,used:6186,fs:"vfat",uuid:"8C2A-41F0"}]},{name:"vdb",size:"100G",kb:104857600,parts:[{name:"vdb1",size:"100G",kb:102626232,used:18473720,fs:"ext4",label:"srv",uuid:"b71e4d0f-2c86-49a3-9d15-0f8e6a3b5c21"}]}]}function Kt(e,{admin:t=!1}={}){let n=e.vfs,s=e.now(),o=new Tt(e,{boot:Date.UTC(2026,9,8,3,2,6)});n.sys=e.sys=o,o.admin=t,o.disks=vn(),o.mounts=[{dev:"vda1",at:"/"},{dev:"vda15",at:"/boot/efi"},{dev:"vdb1",at:"/srv"}];for(let u of["vda","vda1","vda14","vda15","vdb","vdb1"])t&&n.put("/dev/"+u,{data:"",mode:432,group:"disk"});if(t&&n.put("/boot/efi",{type:"d",mode:448}),!t)return o;let r=(u,p,f={})=>n.put(u,{data:p,mtime:s-40*864e5,...f});for(let u of["cron","rsyslogd","logrotate"])r("/usr/sbin/"+u,oe+u,{bin:!0,mode:493});for(let u of["systemd-journald","systemd-networkd","systemd-resolved","systemd-logind","systemd-timesyncd"])r("/usr/lib/systemd/"+u,oe,{bin:!0,mode:493});r("/opt/harbour-sync/agent.py",`#!/usr/bin/env python3
# Harbour sync agent. Reads its settings from /etc/harbour-sync/sync.conf
`,{mode:493}),r("/usr/sbin/nologin",oe+"nologin",{bin:!0,mode:493}),r("/usr/bin/zsh",oe+"zsh",{bin:!0,mode:493}),r("/etc/logrotate.conf",`# see "man logrotate" for details
weekly
rotate 4
create
include /etc/logrotate.d
`),r("/etc/rsyslog.d/50-default.conf",`# Default rules for rsyslog. First match on the left, file on the right.
auth,authpriv.*			/var/log/auth.log
*.*;auth,authpriv.none		-/var/log/syslog
kern.*				-/var/log/kern.log
`);for(let u of[".bashrc",".profile",".bash_logout"])r("/etc/skel/"+u,n.tryGet("/home/learner/"+u)?.data??"");n.put("/etc/sudoers.d",{type:"d",mode:488}),r("/etc/sudoers.d/README",`# Files in this folder are read by sudo. File names with a dot or a ~ are skipped.
# Edit them with: visudo -f /etc/sudoers.d/NAME
`,{mode:288}),n.get("/etc/sudoers").data+=`
@includedir /etc/sudoers.d
`,n.put("/var/spool/cron/crontabs",{type:"d",mode:984,group:"crontab"}),n.put("/var/mail",{type:"d",mode:1533,group:"mail"}),n.put("/var/log/journal",{type:"d",group:"systemd-journal",mode:1517}),r("/etc/default/ssh",`# Default settings for the ssh service
SSHD_OPTS=
`),r("/etc/ssh/ssh_host_ed25519_key.pub",`ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${btoa("hk"+e.host).replace(/=/g,"").slice(0,22)}aQ7 root@${e.host}
`),e.users._groups.crontab=105,e.users._groups.mail=8,e.users._groups.disk=6,e.users._groups["systemd-journal"]=999;for(let[u,p]of Object.entries(e.users))u!=="_groups"&&["www-data","syslog","nobody"].includes(u)&&(p.shell="/usr/sbin/nologin");e.users.martin.shell="/bin/zsh",e.procs.add({pid:655,user:"systemd+",cmd:"/usr/lib/systemd/systemd-timesyncd",name:"systemd-timesyn",stat:"Ssl"});for(let[u,[p,f,c={}]]of Object.entries(bn)){r("/usr/lib/systemd/system/"+u,p,{mtime:Date.UTC(2026,3,8)});let m=864e5,h=Math.floor(s/m)*m;o.meta[u]={...c,last:{day:h,week:h-2*m,morning:h+6*36e5}[c.last]};let y=f||u.endsWith(".timer")||u.endsWith(".target")&&u!=="rescue.target",$=o.unit(u);if(o.state[u]={active:y?"active":"inactive",sub:y?u.endsWith(".timer")?"waiting":u.endsWith(".target")?"active":"running":"dead",pid:f||null,name:e.procs.get(f)?.name,since:y?o.boot+4e3+f%90*100:null,n:0,cmd:$.cfg.Service?.ExecStart?.at(-1)},f&&(e.procs.get(f).unit=u),f&&!yn.test(u)||u.endsWith(".timer"))for(let C of o.wants($))n.put(`/etc/systemd/system/${C}.wants/${u}`,{type:"l",target:"/usr/lib/systemd/system/"+u,mtime:o.boot-9e8})}for(let u of e.procs.list)u.name==="nginx"&&(u.unit="nginx.service");let i={22:"ssh.service",80:"nginx.service",8712:"harbour-sync.service",53:"systemd-resolved.service"};for(let u of e.net.listen)u.unit=i[u.port];o.sshd=we(n),o.sshd.port=String(o.sshd.port);let a=n.tryGet("/var/log/syslog")?.data??"",l=n.tryGet("/var/log/auth.log")?.data??"";o.seed(l),o.seed(a);let d=(u,p,f=6)=>o.log("kernel",p,{t:o.boot+u,pri:f,quiet:!0,fac:"kern"});d(-6e3,"Linux version 6.8.0-49-generic (buildd@lcy02) (gcc 13.2.0) #49-Ubuntu SMP PREEMPT_DYNAMIC"),d(-5900,"Command line: BOOT_IMAGE=/boot/vmlinuz-6.8.0-49-generic root=UUID=3f0c8a52-91d7-4c1e-8b5a-6e2f1d0a7c44 ro quiet"),d(-5e3,"Memory: 4001280K/4193784K available"),d(-4200,"virtio_blk virtio2: [vda] 83886080 512-byte logical blocks (42.9 GB/40.0 GiB)"),d(-4100,"virtio_blk virtio3: [vdb] 209715200 512-byte logical blocks (107 GB/100 GiB)"),d(-3e3,"EXT4-fs (vda1): mounted filesystem 3f0c8a52 ro with ordered data mode"),d(-900,"EXT4-fs (vdb1): mounted filesystem b71e4d0f r/w with ordered data mode"),d(-200,"virtio_net virtio0 eth0: renamed from ens3");for(let u of["systemd-journald","rsyslog","cron","ssh","nginx","harbour-sync"])o.log("systemd",`Started ${u}.service - ${o.desc(u+".service")}.`,{t:o.boot+4e3,pid:1,unit:u+".service",quiet:!0});return o.log("sshd","Server listening on 0.0.0.0 port 22.",{t:o.boot+4100,pid:802,quiet:!0}),o.sort(),o}var Ye=e=>{let t=/^(\d+(?:\.\d+)?)\s*(s|m|h|d)$/.exec(String(e??"0s"));return t?t[1]*{s:1e3,m:6e4,h:36e5,d:864e5}[t[2]]:0},wn=e=>{let t=/^([\d.]+)([KMG])$/.exec(e);return Math.round(t[1]*{K:1024,M:1048576,G:1073741824}[t[2]])},qt=e=>e.replace(/\/[^/]*$/,"");function Yt(e,t){let n=e.sys,s=e.vfs,o={vfs:s,sh:{users:e.users,now:e.now}};for(let[i,a]of Object.entries(t.groups??{}))e.users._groups[i]=a,Ce(o,i);for(let[i,a]of Object.entries(t.users??{})){if(a===null){let d=e.users[i]?.groups??[];delete e.users[i],tt(o,i),d.forEach(u=>Ce(o,u));continue}let l=e.users[i];l?Object.assign(l,a,{groups:[...new Set([l.group,...a.groups??l.groups.slice(1)])]}):(e.users._groups[i]??=a.uid,e.users[i]={gid:a.uid,group:i,home:"/home/"+i,shell:"/bin/bash",gecos:"",password:null,last:20380,...a,groups:[i,...a.groups??[]]},a.home!=="/nonexistent"&&!a.nohome&&s.put(e.users[i].home,{type:"d",owner:i,mode:488,mtime:e.now()-9e8})),Ce(o,i);for(let d of e.users[i].groups)Ce(o,d);tt(o,i)}for(let i of t.files??[])i.size&&(s.get(i.path).fake=wn(i.size));if(!n.admin)return;n.reload(),e.sys.rules=[],n.loadRules(),n.sshd=we(s);for(let i of t.disks??[])n.disks.push({parts:[],...i}),s.put("/dev/"+i.name,{data:"",mode:432,group:"disk"});t.used&&(n.disks[0].parts[0].used=t.used),t.inodes&&(n.inodes=t.inodes);for(let[i,a]of Object.entries(t.crontabs??{}))s.put("/var/spool/cron/crontabs/"+i,{data:a,owner:i,group:"crontab",mode:384,mtime:e.now()-9e8});for(let i of t.journal??[])n.log(i.id,i.msg,{t:i.at?Date.parse(i.at+"Z"):e.now()-Ye(i.ago),pri:i.pri??6,pid:i.pid,unit:i.unit&&et(i.unit),boot:i.boot??0,quiet:!0});let r=[];for(let i of t.services??[]){let a=et(i.unit);n.meta[a]={...n.meta[a]??{},...i};let l=n.unit(a);if(i.http&&Object.assign(e.net.http,Object.fromEntries(Object.entries(i.http).map(([u,p])=>[u,typeof p=="string"?{body:p,type:"text/plain"}:p]))),i.enabled)for(let u of n.wants(l))s.put(`/etc/systemd/system/${u}.wants/${a}`,{type:"l",target:n.file(a).path,mtime:e.now()-8e8});if(i.enabled===!1)for(let u of n.wants(l)){let p=`/etc/systemd/system/${u}.wants/${a}`;s.tryGet(p,{follow:!1})&&s.remove(p,null)}let d=n.val(l,"Service","ExecStart");if(i.state==="inactive"&&n.isActive(a)){let u=n.journal.length;n.stop(a),n.journal.length=u,n.st(a).since=e.now()-Ye(i.since??"2h")}if(i.state==="active"&&!n.isActive(a)&&(a.endsWith(".timer")?n.set(a,"active","waiting"):n.run(a,l,d,i.id??d.split(/\s+/)[0].split("/").pop()),n.st(a).since=e.now()-Ye(i.since??"3d"),n.log("systemd",`Started ${a} - ${n.desc(a)}.`,{t:n.st(a).since,pid:1,unit:a,quiet:!0})),i.state==="failed"){if(n.isActive(a)){let c=n.journal.length;n.stop(a),n.journal.length=c}let u=new Set(n.journal),p=s.tryGet("/var/log/syslog"),f=p?.data;r.push(n.start(a).then(()=>{let c=Ye(i.since??"2h");p&&(p.data=f);for(let m of n.journal)u.has(m)||(m.t-=c);n.st(a).since-=c,n.st(a).n=0,n.sort()}))}}for(let i of t.copies??[]){let a=new Map;for(let l of i.to)for(let d of s.descend(i.from,null)){let u=d.path.slice(i.from.length);if((i.skip??[]).some(f=>u.startsWith(f)))continue;let p=l+u;if(d.node.t==="d"){s.put(p,{type:"d",owner:d.node.u,group:d.node.g,mode:d.node.mode,mtime:d.node.m});continue}if(a.has(u)){let f=a.get(u);f.links++,s.get(qt(p)).c.set(p.split("/").pop(),f)}else a.set(u,s.put(p,{data:d.node.data,bin:d.node.bin,owner:d.node.u,group:d.node.g,mode:d.node.mode,mtime:d.node.m}))}}for(let i of t.removed??[]){let a=s.get(i);a.links>1&&a.links--,s.get(qt(i)).c.delete(i.split("/").pop())}if(t.pkgs){n.pkgs={};for(let[i,a]of Object.entries(t.pkgs)){n.pkgs[i]={st:"ii",ver:"1.0",d:i,...a},n.pkgs[i].st!=="ii"&&(e.missing2=[...e.missing2??[],i]);for(let[l,d]of Object.entries(a.conf??{}))n.pkgs[i].st!=="un"&&!s.tryGet(l)&&s.put(l,{data:d});for(let l of a.files??[])n.pkgs[i].st==="ii"&&!s.tryGet(l)?s.put(l,{data:oe+i,bin:!0,mode:493}):n.pkgs[i].st!=="ii"&&s.tryGet(l)&&s.remove(l,null)}}if(t.net){e.net.up.push(...t.net.up??[]),Object.assign(n,structuredClone(t.net));for(let i of n.nics)i.up??=!0}t.lvm&&(n.lvm=structuredClone(t.lvm));for(let i of n.lvm?.lv??[])i.uuid??="5c3e1a72-0b4d-4f6e-9a18-"+(i.name+"cafe0123456").replace(/[^0-9a-f]/g,"0").slice(0,12).padEnd(12,"0"),s.put(`/dev/${i.vg}/${i.name}`,{data:"",mode:432,group:"disk"});for(let[i,a]of Object.entries(t.mounts??{})){s.exists(a)||s.put(a,{type:"d"});let l=s.get(a),d=l.c;if(!Pe(s,n,i,a))for(let[p,f]of d)l.c.set(p,f)}if(t.perf&&(n.perf=!0,Object.assign(n,t.perf)),t.auditlog&&Wt(s),t.emergency){n.emergency=!0;for(let i of Object.keys(n.state))if(n.isActive(i)&&i.endsWith(".service")&&!/journald|networkd|resolved|logind|dbus|timesyncd/.test(i)){let a=n.journal.length;n.stop(i),n.journal.length=a,Object.assign(n.st(i),{since:null,exit:null,lastPid:null,cmd:void 0})}}for(let i of t.holds??[]){let a=s.tryGet(i.path);n.open.push({unit:i.unit,pid:i.pid,path:i.path,node:a})}n.sort(),e.ready=Promise.all(r)}var re=Date.UTC(2026,10,18,9,14,6);function Ue(e){let t=e>>>0;return()=>{t=t+1831565813|0;let n=Math.imul(t^t>>>15,1|t);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}var J=(e,t)=>t[Math.floor(e()*t.length)],Xt=(e,t)=>{let n=e()*t.reduce((s,o)=>s+o[1],0);for(let[s,o]of t)if((n-=o)<=0)return s;return t[0][0]},Oe=e=>se("%b %e %H:%M:%S",e);function $n(e,{compromised:t=!1}={}){let n=Ue(77),s=[],o=re-3*864e5-5e6,r=38110,i=[["203.0.113.77",46],["198.51.100.23",17],["203.0.113.142",11],["198.51.100.201",7],["192.0.2.45",4],["198.51.100.9",2]],a=["root","root","root","admin","admin","test","oracle","ubuntu","postgres","git","deploy","user","ftpuser","pi"];for(let l=0;l<412&&(o+=6e4*(.4+n()*20)*(n()<.7?.25:2.2),!(o>re-9e5));l++){r+=1+Math.floor(n()*5);let d=(p,f)=>s.push(`${Oe(o)} ${e} ${p} ${f}`),u=n();if(u<.66){let p=Xt(n,i),f=J(n,a),c=32768+Math.floor(n()*28e3),m=["root","deploy"].includes(f);m||d(`sshd[${r}]:`,`Invalid user ${f} from ${p} port ${c}`),d(`sshd[${r}]:`,`Failed password for ${m?"":"invalid user "}${f} from ${p} port ${c} ssh2`),n()<.4&&d(`sshd[${r}]:`,`Connection closed by ${m?"authenticating":"invalid"} user ${f} ${p} port ${c} [preauth]`)}else if(u<.84)d(`CRON[${r}]:`,"pam_unix(cron:session): session opened for user root(uid=0) by root(uid=0)"),d(`CRON[${r}]:`,"pam_unix(cron:session): session closed for user root");else if(u<.93){let p=J(n,["ops","ops","paige","martin"]),f={ops:"10.20.4.8",paige:"10.20.4.52",martin:"10.20.4.66"}[p];d(`sshd[${r}]:`,`Accepted publickey for ${p} from ${f} port ${4e4+Math.floor(n()*9e3)} ssh2: ED25519 SHA256:9fV2mQ0s1Hk7tWcXbR4uYpLzNaE8dJgT3oKiMwSvCqA`),d(`sshd[${r}]:`,`pam_unix(sshd:session): session opened for user ${p}(uid=${{ops:1001,paige:1002,martin:1003}[p]}) by ${p}(uid=0)`)}else d("sudo:",`     ops : TTY=pts/1 ; PWD=/home/ops ; USER=root ; COMMAND=${J(n,["/usr/bin/systemctl restart nginx","/usr/bin/apt update","/usr/bin/tail /var/log/syslog","/usr/bin/du -sh /srv"])}`)}if(t){let l=Date.UTC(2026,10,18,2,0,0),d=s.filter(c=>Date.parse(c.slice(0,15)+" 2026 UTC")>=l),u=s.slice(0,s.length-d.length),p=[],f=l;for(let c=0;c<38;c++)f+=2e3+Math.floor(n()*4e3),p.push(`${Oe(f)} ${e} sshd[${40100+c}]: Failed password for deploy from 198.51.100.201 port ${50100+c*7} ssh2`);return f+=3e3,p.push(`${Oe(f)} ${e} sshd[40140]: Accepted password for deploy from 198.51.100.201 port 50522 ssh2`,`${Oe(f)} ${e} sshd[40140]: pam_unix(sshd:session): session opened for user deploy(uid=1004) by deploy(uid=0)`,`${Oe(f+156e4)} ${e} sshd[40140]: pam_unix(sshd:session): session closed for user deploy`),[...u,...p,...d].join(`
`)+`
`}return s.join(`
`)+`
`}function Vt(e,t=1,n=340,s=5){let o=Ue(s),r=[],i=re-t*864e5,a=(t*864e5-6e5)/n,l=[["systemd[1]:",()=>`Started ${J(o,["Daily apt download activities","Session 412 of User ops","Cleanup of Temporary Directories","Rotate log files"])}.`,16],["CRON[41000]:",()=>`(root) CMD (${J(o,["cd / && run-parts --report /etc/cron.hourly","/opt/harbour-sync/bin/sync.sh","test -x /usr/sbin/anacron || run-parts /etc/cron.daily"])})`,20],["harbour-sync[1184]:",()=>J(o,["INFO pulled 14 manifests","INFO nothing to do","WARN depot-north responded slowly (2114 ms)","ERROR upload failed: connection timed out","INFO queue length 3","ERROR manifest 88214 has a bad checksum"]),30],["kernel:",()=>J(o,["[UFW BLOCK] IN=eth0 OUT= SRC=203.0.113.77 DST=10.20.4.17 PROTO=TCP DPT=23","[UFW BLOCK] IN=eth0 OUT= SRC=198.51.100.23 DST=10.20.4.17 PROTO=TCP DPT=445",'audit: type=1400 apparmor="ALLOWED"']),12],["systemd-resolved[612]:",()=>"Clock change detected. Flushing caches.",3],["nginx[934]:",()=>J(o,["reload requested","worker process 936 exited with code 0"]),4],["systemd-networkd[588]:",()=>"eth0: DHCPv4 address 10.20.4.17/24 renewed",4]];for(let d=0;d<n;d++){i+=a*(.3+o()*1.4);let u=Xt(o,l.map(p=>[p,p[2]]));r.push(`${Oe(Math.min(i,re-4e3))} ${e} ${u[0].replace("41000",41e3+d)} ${u[1]()}`)}return r.join(`
`)+`
`}function kn({compromised:e=!1,n:t=640}={}){let n=Ue(21),s=[],o=re-864e5,r=[["/",200,5120],["/",200,5120],["/schedule",200,8841],["/static/app.css",200,14210],["/static/app.js",200,48211],["/static/logo.svg",304,0],["/api/status",200,96],["/api/status",200,96],["/manifests?depot=north",200,15310],["/login",200,2210],["/favicon.ico",404,162],["/reports/weekly.pdf",200,220114]],i=["/wp-login.php","/.env","/phpmyadmin/","/admin","/.git/config","/backup.zip","/cgi-bin/test"],a=["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36","Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15","Mozilla/5.0 (X11; Linux x86_64; rv:132.0) Gecko/20100101 Firefox/132.0"],l=(d,u,p,f,c)=>s.push([o,`${d} - - [${se("%d/%b/%Y:%H:%M:%S %z",o)}] "${u} HTTP/1.1" ${p} ${f} "-" "${c}"`]);for(let d=0;d<t&&(o+=864e5/t*(.2+n()*1.6),!(o>re-6e4));d++)if(n()<.12)l(J(n,["203.0.113.77","198.51.100.23","203.0.113.142"]),"GET "+J(n,i),404,162,J(n,["python-requests/2.31.0","curl/7.88.1","Mozilla/5.0 zgrab/0.x"]));else{let u=J(n,r),p=n()<.025;l("10.20."+J(n,[4,4,6,9])+"."+(20+Math.floor(n()*60)),(u[0]==="/login"&&n()<.5?"POST ":"GET ")+u[0],p?500:u[1],p?580:u[2],J(n,a))}if(e){let d=[[2,11,40,"GET /uploads/",200,1402],[2,12,5,"POST /upload.php",200,88],[2,12,31,"GET /uploads/.thumbs.php",200,12],[2,13,2,"POST /uploads/.thumbs.php",200,431],[2,14,47,"POST /uploads/.thumbs.php",200,2210],[2,19,12,"POST /uploads/.thumbs.php",200,88120],[2,26,55,"GET /uploads/export.tar.gz",200,4811032]];for(let[u,p,f,c,m,h]of d)o=Date.UTC(2026,10,18,u,p,f),l("198.51.100.201",c,m,h,"Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/115.0");s.sort((u,p)=>u[0]-p[0])}return s.map(d=>d[1]).join(`
`)+`
`}var as=()=>`PNG\r

\0\0\0\rIHDR\0\0\0\0\0Ð\b\0\0\0`+Se(900,3)+"\0\0\0\0IEND®B`",ls=(e=1200,t=4)=>"ÿØÿà\0JFIF\0\0\0H\0H\0\0"+Se(e,t)+"ÿÙ",ds=(e="Harbourline Logistics")=>`%PDF-1.7
%âãÏÓ
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
4 0 obj
<< /Title (${e}) /Producer (DocWriter 11) >>
endobj
`+Se(700,9)+`
startxref
1184
%%EOF
`,Se=(e,t)=>{let n=Ue(t),s="";for(let o=0;o<e;o++)s+=String.fromCharCode(Math.floor(n()*256));return s};function xn(){let e=(t,n,s,o=[],r=null,i="")=>({uid:t,gid:t,group:n,groups:[n,...o],home:s,password:r,gecos:i});return{root:e(0,"root","/root",[],null,"root"),learner:e(1e3,"learner","/home/learner",["adm","sudo","analysts"],"shellschool","Learner"),ops:e(1001,"ops","/home/ops",["adm","sudo"],"Tide&Timber-88","Operations"),paige:e(1002,"paige","/home/paige",["analysts"],null,"Paige Riley"),martin:e(1003,"martin","/home/martin",["analysts"],null,"Martin Olson"),deploy:e(1004,"deploy","/home/deploy",["www-data"],null,"Deployment"),"www-data":e(33,"www-data","/var/www",[],null,"www-data"),syslog:e(104,"syslog","/nonexistent",["adm"],null,""),nobody:e(65534,"nogroup","/nonexistent"),_groups:{root:0,adm:4,sudo:27,"www-data":33,shadow:42,analysts:1500,learner:1e3,ops:1001,paige:1002,martin:1003,deploy:1004,syslog:104,nogroup:65534}}}var ht=`# ~/.bashrc: executed by bash for non-login shells.

# If not running interactively, don't do anything
case $- in
    *i*) ;;
      *) return;;
esac

HISTSIZE=1000
HISTFILESIZE=2000

# colours
alias ls='ls --color=auto'
alias grep='grep --color=auto'

# some more ls aliases
alias ll='ls -alF'
alias la='ls -A'
alias l='ls -CF'
`;function Sn({host:e="files01",ip:t="10.20.4.17",missing:n=[],compromised:s=!1,admin:o=!1,clock:r,remotes:i}={}){let a=performance.now(),l=r??{t:0,t0:a},d=()=>re+(performance.now()-l.t0)+l.t,u=new Je({now:d}),p=xn(),f=(k,T=10,S=12)=>Math.min(re-54e4,re-k*864e5+(T-9)*36e5+(S-14)*6e4),c=(k,T,S={})=>u.put(k,{data:T,mtime:S.mtime??f(S.d??40),...S}),m=(k,T={})=>u.put(k,{type:"d",mtime:f(T.d??60),...T});for(let k of["/usr","/usr/bin","/usr/sbin","/usr/lib","/usr/local","/usr/local/bin","/usr/share","/usr/share/doc","/usr/share/man","/etc","/home","/opt","/srv","/mnt","/media","/boot","/dev","/proc","/sys","/run","/var","/var/log","/var/lib","/var/cache","/var/spool","/var/spool/cron","/var/backups","/var/www"])m(k);m("/tmp",{mode:1023,d:0}),m("/var/tmp",{mode:1023}),m("/root",{mode:448}),u.put("/bin",{type:"l",target:"usr/bin",mtime:f(60)}),u.put("/sbin",{type:"l",target:"usr/sbin",mtime:f(60)}),u.put("/lib",{type:"l",target:"usr/lib",mtime:f(60)}),nt(u,n,Qe),c("/usr/bin/bash",oe+"bash",{bin:!0,mode:493}),u.put("/usr/bin/sh",{type:"l",target:"dash",mtime:f(60)}),c("/usr/bin/dash",oe+"dash",{bin:!0,mode:493}),c("/usr/bin/python3",oe+"python3",{bin:!0,mode:493}),c("/usr/sbin/sshd",oe,{bin:!0,mode:493}),c("/usr/sbin/nginx",oe,{bin:!0,mode:493}),c("/dev/null","",{mode:438}),c("/proc/version",`Linux version 6.8.0-49-generic (buildd@lcy02) (gcc 13.2.0) #49-Ubuntu SMP PREEMPT_DYNAMIC
`),c("/proc/cpuinfo",[0,1,2,3].map(k=>`processor	: ${k}
model name	: Virtual CPU @ 2.60GHz
cpu MHz		: 2593.906
cache size	: 32768 KB
cpu cores	: 2

`).join("")),c("/proc/meminfo",`MemTotal:        4001280 kB
MemFree:         1914260 kB
MemAvailable:    2817860 kB
Buffers:          118204 kB
Cached:          1021112 kB
SwapTotal:       2097148 kB
SwapFree:        2097148 kB
`),c("/proc/uptime",`3564720.11 13892110.42
`);let h=["root","daemon","bin","sys","www-data","nobody","syslog","sshd","ops","learner","paige","martin","deploy"];c("/etc/passwd",`root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
bin:x:2:2:bin:/bin:/usr/sbin/nologin
sys:x:3:3:sys:/dev:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
syslog:x:104:104::/nonexistent:/usr/sbin/nologin
sshd:x:110:65534::/run/sshd:/usr/sbin/nologin
learner:x:1000:1000:Learner,,,:/home/learner:/bin/bash
ops:x:1001:1001:Operations,,,:/home/ops:/bin/bash
paige:x:1002:1002:Paige Riley,,,:/home/paige:/bin/bash
martin:x:1003:1003:Martin Olson,,,:/home/martin:/bin/zsh
deploy:x:1004:1004:Deployment:/home/deploy:/bin/bash
`),c("/etc/group",`root:x:0:
adm:x:4:syslog,learner,ops
sudo:x:27:learner,ops
www-data:x:33:deploy
shadow:x:42:
learner:x:1000:
ops:x:1001:
paige:x:1002:
martin:x:1003:
deploy:x:1004:
analysts:x:1500:learner,paige,martin
`),c("/etc/shadow",h.map(k=>`${k}:${["root","learner","ops","paige","martin","deploy"].includes(k)?"$y$j9T$simulatedhash$"+btoa(k+"x").replace(/=/g,"")+"notarealhash":"*"}:20380:0:99999:7:::`).join(`
`)+`
`,{mode:416,group:"shadow"}),c("/etc/sudoers",`Defaults	env_reset
Defaults	mail_badpass
root	ALL=(ALL:ALL) ALL
%sudo	ALL=(ALL:ALL) ALL
`,{mode:288}),c("/etc/hostname",e+`
`),c("/etc/hosts",`127.0.0.1 localhost
127.0.1.1 ${e}.harbourline.lab ${e}
10.20.4.17 files01.harbourline.lab files01
10.20.4.20 web01.harbourline.lab web01
10.20.4.60 backup01.harbourline.lab backup01
`),c("/etc/os-release",`PRETTY_NAME="Ubuntu 24.04.1 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
VERSION="24.04.1 LTS (Noble Numbat)"
ID=ubuntu
ID_LIKE=debian
`),c("/etc/resolv.conf",`nameserver 127.0.0.53
search harbourline.lab
`),c("/etc/fstab",`# <file system> <mount point> <type> <options> <dump> <pass>
/dev/vda1  /          ext4  defaults  0 1
/dev/vda15 /boot/efi  vfat  umask=0077 0 1
/dev/vdb1  /srv       ext4  defaults  0 2
`),c("/etc/timezone",`Etc/UTC
`),c("/etc/shells",`/bin/sh
/bin/bash
/usr/bin/bash
/bin/zsh
`),c("/etc/motd",`
  Harbourline Logistics. Authorised users only. Activity is logged.

`),c("/etc/crontab",`# m h dom mon dow user  command
17 *  * * *  root  cd / && run-parts --report /etc/cron.hourly
25 6  * * *  root  run-parts --report /etc/cron.daily
*/10 * * * * root  /opt/harbour-sync/bin/sync.sh
`),c("/etc/profile",`# system-wide .profile
PATH="/usr/local/bin:/usr/bin:/bin"
export PATH
`),c("/etc/bash.bashrc",`# system-wide .bashrc
`),c("/etc/ssh/sshd_config",`# This is the sshd server system-wide configuration file.
Include /etc/ssh/sshd_config.d/*.conf

Port 22
#AddressFamily any
#ListenAddress 0.0.0.0

# Authentication:
LoginGraceTime 2m
PermitRootLogin no
#StrictModes yes
MaxAuthTries 6

PubkeyAuthentication yes
PasswordAuthentication yes
PermitEmptyPasswords no

X11Forwarding yes
PrintMotd no
Subsystem sftp /usr/lib/openssh/sftp-server
`),c("/etc/nginx/nginx.conf",`user www-data;
worker_processes auto;
pid /run/nginx.pid;

events {
    worker_connections 768;
}

http {
    include /etc/nginx/mime.types;
    access_log /var/log/nginx/access.log;
    error_log /var/log/nginx/error.log;
    include /etc/nginx/sites-enabled/*;
}
`),c("/etc/nginx/sites-available/intranet",`server {
    listen 80;
    server_name intranet.harbourline.lab;
    root /srv/www/intranet;
    index index.html;
}
`),u.put("/etc/nginx/sites-enabled/intranet",{type:"l",target:"../sites-available/intranet",mtime:f(33)}),c("/etc/apt/sources.list",`deb http://archive.ubuntu.test/ubuntu noble main universe
deb http://archive.ubuntu.test/ubuntu noble-updates main universe
`),c("/etc/logrotate.d/nginx",`/var/log/nginx/*.log {
    daily
    rotate 14
    compress
}
`);for(let k of["cron.d","cron.daily","cron.hourly","cron.weekly","ssh/sshd_config.d","default","network","ssl/certs","ssl/private"])m("/etc/"+k);u.get("/etc/ssl/private").mode=456,c("/var/log/auth.log",$n(e,{compromised:s}),{owner:"syslog",group:"adm",mode:416,d:0,mtime:re-9e5}),c("/var/log/syslog",Vt(e),{owner:"syslog",group:"adm",mode:416,mtime:re-4e3}),c("/var/log/syslog.1",Vt(e,2,220,6),{owner:"syslog",group:"adm",mode:416,d:1}),c("/var/log/nginx/access.log",kn({compromised:s}),{owner:"www-data",group:"adm",mode:416,mtime:re-6e4}),c("/var/log/nginx/error.log",`2026/11/18 03:12:09 [error] 936#936: *8812 open() "/srv/www/intranet/favicon.ico" failed (2: No such file or directory), client: 10.20.4.31
2026/11/18 07:41:55 [error] 936#936: *9034 upstream timed out (110: Connection timed out) while reading response header from upstream, client: 10.20.6.44
`,{owner:"www-data",group:"adm",mode:416,d:0}),c("/var/log/dpkg.log",`2026-11-02 06:12:41 upgrade curl:amd64 8.5.0-2.3 8.5.0-2.4
2026-11-02 06:12:42 status installed curl:amd64 8.5.0-2.4
`,{d:16}),c("/var/log/wtmp",Se(384,8),{bin:!0,d:0,group:"adm",mode:436}),c("/var/log/btmp",Se(768,12),{bin:!0,d:0,mode:432,group:"adm"}),c("/opt/harbour-sync/README.md",`# harbour-sync

Pulls shipping manifests from the depots every ten minutes.

Owner: ops@harbourline.lab
Config: /etc/harbour-sync/sync.conf
`,{d:120}),c("/opt/harbour-sync/bin/sync.sh",`#!/bin/bash
# Pull manifests from every depot listed in the config.
source /etc/harbour-sync/sync.conf
for depot in north south east; do
    echo "syncing $depot"
done
`,{mode:493,d:44}),c("/opt/harbour-sync/VERSION",`2.8.1
`,{d:44}),c("/etc/harbour-sync/sync.conf",`# harbour-sync configuration
DEPOTS="north south east"
INTERVAL=600
LOG_LEVEL=info
API_URL=http://api.harbourline.lab/v2
API_USER=svc-sync
API_PASSWORD=Cr4ne-Lantern-19
`,{d:44}),c("/srv/www/intranet/index.html",`<!doctype html>
<html>
<head><title>Harbourline intranet</title></head>
<body>
<h1>Good morning, Harbourline</h1>
<p>Next sailing: 14:20, berth 4.</p>
</body>
</html>
`,{owner:"deploy",group:"www-data",d:12}),c("/srv/www/intranet/static/app.css",`body { font-family: sans-serif; margin: 2rem; }
`,{owner:"deploy",group:"www-data",d:30}),c("/srv/www/intranet/static/logo.svg",`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 8h10L8 10H2z"/></svg>
`,{owner:"deploy",group:"www-data",d:90}),m("/srv/share",{group:"analysts",mode:1533}),c("/srv/share/README.txt",`Shared folder for the analysts group.
Put finished work here. Do not store passwords.
`,{owner:"paige",group:"analysts",d:21}),c("/srv/share/shipments.csv",`id,depot,container,weight_kg,status,date
`+(()=>{let k=Ue(9),T="";for(let S=0;S<60;S++)T+=`${8800+S},${J(k,["north","south","east","north"])},HLXU${1e5+Math.floor(k()*899999)},${900+Math.floor(k()*21e3)},${J(k,["delivered","delivered","delivered","in-transit","held"])},2026-11-${String(1+Math.floor(S/4)).padStart(2,"0")}
`;return T})(),{owner:"paige",group:"analysts",mode:436,d:3}),c("/var/backups/passwd.bak",u.get("/etc/passwd").data,{mode:384,d:1}),c("/usr/share/dict/words","abacus able about absent access account actor adapt address admin alarm album alert alias allow alpha anchor angle apple apply april arch archive array arrow audit author backup badge balance banner barrel basic batch beacon berth binary block board bolt border bottle bounce bridge brief browser buffer bundle cable cache canal captain cargo carrier castle chain channel chart check chief cipher circle claim client cloud coast code column command compass console container copy core course crane create credit crew crypto cursor cycle daemon data deck decode default delay delta depot detail device digit direct dock domain double draft drive driver echo edge editor effect email empty engine enter entry error escape event exact exit export extra fabric factor fetch field file filter final find finger firewall flag fleet flood floor focus folder follow force format forward frame freight front garden gate gauge ghost global grant graph green grid group guard guest habit hammer handle harbour hash header height hidden history host hotel hour".split(" ").join(`
`)+`
`,{d:300});let y={owner:"learner"};m("/home/learner",{...y,mode:488,d:0}),c("/home/learner/.bashrc",ht,{...y,d:40}),c("/home/learner/.profile",`# ~/.profile: executed by the command interpreter for login shells.
if [ -f "$HOME/.bashrc" ]; then
    . "$HOME/.bashrc"
fi
`,{...y,d:40}),c("/home/learner/.bash_logout",`# ~/.bash_logout
`,{...y,d:40}),c("/home/learner/welcome.txt",`Welcome to ${e}, a server at Harbourline Logistics.

This is your account for the Linux 101 labs. Nothing here is real,
so you cannot break anything that matters. Try things.

Your password for sudo is: shellschool

Lost? Type "man" and a command name, or open the Command Guide.
`,{...y,d:2}),c("/home/learner/notes.txt",`things to remember
------------------
- tab completes names
- up arrow brings back the last command
- ctrl+c stops whatever is running
- q leaves the manual
`,{...y,d:2});for(let k of["Documents","Downloads","Pictures"])m("/home/learner/"+k,{...y,d:3});c("/home/learner/Documents/onboarding.txt",`Day 1: get a laptop, meet the team.
Day 2: Linux 101.
Day 3: find out where the good coffee is.
`,{...y,d:5}),c("/home/learner/Documents/server-list.txt",`files01  10.20.4.17  file shares and sync
web01    10.20.4.20  public website
backup01 10.20.4.60  nightly backups
`,{...y,d:5}),c("/home/learner/Downloads/definitely-not-a-prank.url",`[InternetShortcut]
URL=https://www.youtube.com/watch?v=dQw4w9WgXcQ
`,{...y,d:1});for(let[k,T]of[["ops",488],["paige",493],["martin",448],["deploy",488]])m("/home/"+k,{owner:k,mode:T,d:6}),c(`/home/${k}/.bashrc`,ht,{owner:k});c("/home/paige/todo.txt",`- check the held containers
- ask ops to clean up /srv/share
- book leave
`,{owner:"paige",d:2}),c("/home/paige/.bash_history",`ls
cd /srv/share
vim shipments.csv
exit
`,{owner:"paige",mode:384,d:1}),c("/home/ops/restart-notes.txt",`nginx: sudo systemctl restart nginx
`,{owner:"ops",d:9}),c("/root/.bashrc",ht),c("/root/README",`You are root. Read twice, type once.
`,{d:100});let $=new Fe([{pid:1,ppid:0,cmd:"/sbin/init",name:"systemd",mem:.3,rss:13312,vsz:167648,stat:"Ss",time:"0:41"},{pid:2,ppid:0,cmd:"[kthreadd]",name:"kthreadd",mem:0,rss:0,vsz:0},{pid:17,ppid:2,cmd:"[rcu_preempt]",name:"rcu_preempt",mem:0,rss:0,vsz:0,stat:"I",time:"1:02"},{pid:18,ppid:2,cmd:"[migration/0]",name:"migration/0",mem:0,rss:0,vsz:0},{pid:84,ppid:2,cmd:"[kswapd0]",name:"kswapd0",mem:0,rss:0,vsz:0},{pid:391,cmd:"/usr/lib/systemd/systemd-journald",name:"systemd-journal",mem:.6,rss:24320,vsz:66828,stat:"Ss",time:"0:22"},{pid:588,user:"systemd+",cmd:"/usr/lib/systemd/systemd-networkd",name:"systemd-network",mem:.2,rss:9344,vsz:19004,stat:"Ss"},{pid:612,user:"systemd+",cmd:"/usr/lib/systemd/systemd-resolved",name:"systemd-resolve",mem:.3,rss:12928,vsz:21588,stat:"Ss",time:"0:09"},{pid:701,cmd:"/usr/sbin/cron -f -P",name:"cron",mem:0,rss:2816,vsz:6824,stat:"Ss"},{pid:706,user:"message+",cmd:"@dbus-daemon --system --address=systemd: --nofork",name:"dbus-daemon",rss:5120,vsz:9640,stat:"Ss"},{pid:718,user:"syslog",cmd:"/usr/sbin/rsyslogd -n -iNONE",name:"rsyslogd",rss:6272,vsz:222508,stat:"Ssl",time:"0:18"},{pid:733,cmd:"/usr/lib/systemd/systemd-logind",name:"systemd-logind",rss:8832,vsz:18152,stat:"Ss"},{pid:802,cmd:"sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups",name:"sshd",rss:8064,vsz:12020,stat:"Ss",time:"0:33"},{pid:934,cmd:"nginx: master process /usr/sbin/nginx -g daemon on; master_process on;",name:"nginx",rss:2304,vsz:11156,stat:"Ss"},{pid:936,ppid:934,user:"www-data",cmd:"nginx: worker process",name:"nginx",mem:.1,rss:5376,vsz:12880,time:"0:51"},{pid:937,ppid:934,user:"www-data",cmd:"nginx: worker process",name:"nginx",mem:.1,rss:5376,vsz:12880,time:"0:49"},{pid:1184,user:"root",cmd:"/usr/bin/python3 /opt/harbour-sync/agent.py --config /etc/harbour-sync/sync.conf",name:"harbour-sync",cpu:1.2,mem:1.4,rss:57344,vsz:214820,stat:"Ssl",time:"12:40"},{pid:1990,user:"ops",cmd:"/usr/lib/systemd/systemd --user",name:"systemd",rss:11264,vsz:20060,stat:"Ss",start:"Nov17"},{pid:2031,ppid:802,cmd:"sshd: ops [priv]",name:"sshd",rss:10240,vsz:14724,stat:"Ss",start:"Nov17"},{pid:2044,ppid:2031,user:"ops",cmd:"sshd: ops@pts/1",name:"sshd",rss:7040,vsz:14984,start:"Nov17"},{pid:2045,ppid:2044,user:"ops",cmd:"-bash",name:"bash",tty:"pts/1",rss:5248,vsz:8736,stat:"Ss+",start:"Nov17"},{pid:2101,ppid:802,cmd:"sshd: learner [priv]",name:"sshd",rss:10368,vsz:14724,stat:"Ss",start:"09:14"},{pid:2113,ppid:2101,user:"learner",cmd:"sshd: learner@pts/0",name:"sshd",rss:7168,vsz:14984,start:"09:14"}],{start:4100}),C={"http://intranet.harbourline.lab/":{body:u.get("/srv/www/intranet/index.html").data},"http://intranet.harbourline.lab/tools/checklist.txt":{type:"text/plain",body:`New server checklist
--------------------
[ ] Who am I, and what may I do?   whoami; id; sudo -l
[ ] What is this machine?          hostname; uname -a; cat /etc/os-release
[ ] What is running?               ps aux; ss -tuln
[ ] Who else is here?              who; last
[ ] Is there space?                df -h; free -h
`},"http://intranet.harbourline.lab/old":{status:301,headers:{Location:"http://intranet.harbourline.lab/"},body:""},"http://coffee.harbourline.lab/":{status:418,type:"text/plain",body:`I'm a teapot, short and stout.
Try the kitchen on floor 2.
`},"http://api.harbourline.lab/v2/status":{type:"application/json",body:`{"status":"ok","depots":{"north":"up","south":"up","east":"degraded"},"queue":3}
`}},E={ip:t,domain:"harbourline.lab",http:C,dns:{"intranet.harbourline.lab":"10.20.4.17","api.harbourline.lab":"10.20.4.25","coffee.harbourline.lab":"10.20.4.25",coffee:"10.20.4.25","files01.harbourline.lab":"10.20.4.17",files01:"10.20.4.17","web01.harbourline.lab":"10.20.4.20",web01:"10.20.4.20","backup01.harbourline.lab":"10.20.4.60",backup01:"10.20.4.60"},up:["10.20.4.1","10.20.4.17","10.20.4.20","10.20.4.60","10.20.4.8"],listen:[{proto:"udp",addr:"127.0.0.53",port:53,name:"systemd-resolve",pid:612},{proto:"tcp",addr:"0.0.0.0",port:22,name:"sshd",pid:802},{proto:"tcp",addr:"0.0.0.0",port:80,name:"nginx",pid:934},{proto:"tcp",addr:"127.0.0.1",port:8712,name:"harbour-sync",pid:1184}],remote:{}};if(e!=="backup01"){let k=new Je({now:d});for(let T of["/usr","/etc","/home","/tmp","/var","/backups"])k.put(T,{type:"d",mtime:f(90)});nt(k,[],Qe),k.put("/home/learner",{type:"d",owner:"learner",mode:488,mtime:f(3)}),k.put("/home/learner/readme.txt",{data:`backup01 keeps nightly copies of every server.
This week's set is in /backups.
`,owner:"learner",mtime:f(3)}),k.put("/etc/hostname",{data:`backup01
`}),k.put("/etc/passwd",{data:u.get("/etc/passwd").data});for(let T=1;T<=5;T++)k.put(`/backups/files01-2026-11-${12+T}.tar.gz`,{data:"\b\0"+Se(2e3+T*77,40+T),bin:!0,mtime:f(6-T,3,0)});k.put("/backups/SHA256SUMS",{data:`see the weekly report
`,mtime:f(1,3,5)}),E.remote={"backup01.harbourline.lab":{host:"backup01",vfs:k,users:{learner:p.learner},fingerprint:"SHA256:Qm8rT1vYwH3kLzXcN5bJfUe7dPaSgR2iOoV9tMnWlEs"},backup01:{host:"backup01",vfs:k,users:{learner:p.learner},fingerprint:"SHA256:Qm8rT1vYwH3kLzXcN5bJfUe7dPaSgR2iOoV9tMnWlEs"}}}let q={vfs:u,users:p,procs:$,net:E,now:d,host:e,skip:k=>{l.t+=k}};Kt(q,{admin:o});let L=k=>"SHA256:"+btoa(k+"harbourline-host-key-0123456789").replace(/[=+/]/g,"x").slice(0,43);E.self={host:e,vfs:u,users:p,procs:$,net:E,sys:q.sys,fingerprint:L(e)};for(let[k,T]of Object.entries(i??{})){let S=En({...T,world:{admin:!0,...T.world,host:k,ip:T.ip,clock:l}}),H={host:k,vfs:S.vfs,users:S.users,procs:S.procs,net:S.net,sys:S.sys,via:T.via,fingerprint:L(k),hostkey:T.hostkey,ready:S.ready};S.net.self=H,E.remote[k]=H,E.remote[k+".harbourline.lab"]=H,E.dns[k]=E.dns[k+".harbourline.lab"]=T.ip,E.up.push(T.ip)}return q}function En(e){let t=Sn({...e.world??{},remotes:e.remotes}),n=e.user??"learner";for(let[s,o]of Object.entries(e.users??{}))o&&!t.users[s]&&(t.users[s]={...o,groups:[s],group:s,home:o.home??"/home/"+s});for(let s of e.files??[])s.link?t.vfs.put(s.path,{type:"l",target:s.link,owner:s.owner??n}):t.vfs.put(s.path,{type:s.dir?"d":"f",bin:s.binary||void 0,data:s.b64?atob(s.b64):s.binary?s.content.replace(/%NOISE(\d*)%/g,(o,r)=>Se(300,+r||1)):s.content??"",owner:s.owner??n,group:s.group,mode:s.mode?parseInt(s.mode,8):void 0,mtime:t.now()-(s.age??1)*864e5});for(let s of e.procs??[])t.procs.add(s);e.conns&&(t.net.conns=e.conns);for(let s of Object.keys(e.users??{}))if(e.users[s]&&!e.users[s].keep){let o=t.users[s];o&&o.uid===e.users[s].uid&&!t.users._groups[s]&&delete t.users[s]}return Yt(t,e),t.missing=t.missing2,t}var X="/C/$Recycle.Bin",An=e=>e==="/C"?"C:\\":e.replace(/^\/C/,"C:").replace(/\//g,"\\"),Tn=(e,t)=>e.skin==="ws"?An(t):t,On={exe:"Application",txt:"Text file",md:"Markdown file",log:"Log file",csv:"CSV file",pdf:"PDF document",jpg:"JPEG image",png:"PNG image",zip:"Zip archive",gz:"Gzip archive",sh:"Shell script",docx:"Document",xlsx:"Spreadsheet",conf:"Config file",url:"Internet shortcut",html:"Web page",dll:"System library",db:"Database",php:"PHP script",lnk:"Shortcut"},gt=(e,t)=>t.t==="d"?"Folder":t.t==="l"?"Link":On[(/\.(\w+)$/.exec(e)?.[1]??"").toLowerCase()]??(t.mode&73?"Program":"File"),ce=null,gs={title:"Files",w:820,h:500,min:[340,240],single:!1,desc:"folders explorer",create(e,t){let n=t.machine,s=n.vfs,o=n.skin==="ws",r=n.kind==="win",i=()=>r?n.token(n.user,!1):{name:n.user,...n.users[n.user]},a=([g,w])=>m||!(g.startsWith(".")&&!r||r&&/[HS]/.test(w.attr??"")),l=t.args?.path??n.home,d=null,u=[],p=[],f="list",c=["name",1],m=!1,h=t.state,y=v("div.f-crumbs"),$=v("div.f-list",{tabIndex:0,"data-focus":"",role:"grid",ariaLabel:"Files"}),C=v("nav.f-side"),E=v("div.f-foot");$.dataset.focus="";let q=(g,w,x)=>v("button.ib",{type:"button",ariaLabel:w,title:w,onClick:x},Ae(g)),L=q("back","Back",()=>{u.length&&(p.push(l),l=u.pop(),M())}),k=q("fwd","Forward",()=>{p.length&&(u.push(l),l=p.pop(),M())}),T=q("up","Up one folder",()=>H(le(l)));e.append(v("div.f-top",{},L,k,T,y,q("grid","Switch view",()=>{f=f==="list"?"grid":"list",M()}),(!o||r)&&v("button.ib",{type:"button",title:"Show hidden files",ariaLabel:"Show hidden files",onClick:g=>{m=!m,g.currentTarget.classList.toggle("on",m),h?.set("files.hidden"),M()}},".*")),v("div.f-main",{},C,$),E);let S=(g,w)=>{Le("bad"),t.desk.notify(w,g instanceof ge?g.message+".":String(g),{icon:"files",kind:"bad"})},H=g=>{try{s.list(g,i())}catch(w){return S(w,`Cannot open ${Z(g)}`)}g!==l&&(u.push(l),p=[],l=g,d=null,h?.note("listed",g),M(!0))},P=g=>{let w=U(g,l),x=s.tryGet(w);if(!x)return;if(x.t==="d")return H(w);if(l===X)return t.desk.notify("This file is in the recycle bin","Restore it first. Right-click the file and choose Restore.",{icon:"bin"});if(/\.url$/.test(g)){let D=/https?:\/\/\S+/.exec(x.data)?.[0];h?.note("open-link",D);return}let j=Object.entries(n.assoc??{}).find(([D])=>w.toLowerCase().endsWith(D));if(j)return t.desk.open(j[1],{path:w});if(x.bin)return/\.(jpe?g|png)$/i.test(g)?t.desk.notify(g,"Pictures are not drawn in this lab. You can still look at the raw bytes.",{icon:"files",action:t.desk.apps.includes("hex")&&{label:"Open in Hex Viewer",run:()=>t.desk.open("hex",{path:w})}}):t.desk.notify(`Cannot open ${g}`,"No app here can show this file as text.",{icon:"files",action:t.desk.apps.includes("hex")&&{label:"Open in Hex Viewer",run:()=>t.desk.open("hex",{path:w})}});try{s.read(w,i()),t.desk.open("editor",{path:w})}catch(D){S(D,`Cannot open ${g}`)}},W={rename:g=>{let w=[...$.querySelectorAll("[data-n]")].find(R=>R.dataset.n===g),x=w?.querySelector(".f-n");if(!x)return;let j=v("input.f-ren",{value:g,ariaLabel:"New name",onKeydown:R=>{R.stopPropagation(),R.key==="Enter"&&j.blur(),R.key==="Escape"&&(j.value=g,j.blur())},onBlur:()=>{let R=j.value.trim();if(R&&R!==g&&!R.includes("/"))try{if(s.exists(U(R,l)))throw new ge("EEXIST");s.move(U(g,l),U(R,l),i()),d=R}catch(z){S(z,`Cannot rename ${g}`)}M()}});x.replaceWith(j),j.focus();let D=g.lastIndexOf(".");j.setSelectionRange(0,D>0?D:g.length)},del:g=>{let w=U(g,l);try{o&&l!==X?(s.move(w,X+"/"+g,i()),(n.binFrom??={})[g]=w,h?.note("file-binned",w)):(s.remove(w,i(),{recursive:!0}),h?.note("file-deleted",w)),d=null}catch(x){S(x,`Cannot delete ${g}`)}},restore:g=>{try{s.move(X+"/"+g,n.binFrom?.[g]??n.home+"/"+g,i())}catch(w){S(w,`Cannot restore ${g}`)}},paste:()=>{if(!ce)return;let g=Z(ce.path),w=U(g,l);s.exists(w)&&(w=U(g.replace(/(\.[^.]+)?$/," (copy)$1"),l));try{ce.cut?s.move(ce.path,w,i()):s.copy(ce.path,w,i()),ce.cut&&(ce=null)}catch(x){S(x,"Cannot paste")}},mk:g=>{let w=g?"New folder":"New file.txt",x=2;for(;s.exists(U(w,l));)w=g?`New folder ${x++}`:`New file ${x++}.txt`;try{g?s.mkdir(U(w,l),i()):s.write(U(w,l),"",i()),M(),W.rename(w)}catch(j){S(j,"Cannot create it here")}}},ne=g=>{let w=U(g,l),x=s.tryGet(w,{follow:!1});if(!x)return;h?.note("props",w),h?.set("props:"+w);let j=s.size(x),D=[["Type",gt(g,x)],["Detected as",x.t==="f"?At(x).split(",")[0]:"-"],["Location",Tn(n,l)],["Size",`${Q(j)} (${j.toLocaleString("en")} bytes)`],["Modified",se("%e %b %Y, %H:%M",x.m)],...r?[["Owner",x.acl2?.o??"-"],["Attributes",[...x.attr??""].map(z=>({R:"Read-only",H:"Hidden",S:"System",A:"Archive"})[z]).join(", ")||"-"],["Publisher",x.pub??(/\.exe$/i.test(g)?"Unknown (not signed)":"-")],["Permissions",v("ul.f-acl",{},(x.acl2?.L??[]).map(z=>v("li",{},`${z.w.replace(/^.*\\/,"")}: ${z.a?"":"DENY "}${{F:"Full control",M:"Modify",RX:"Read and run",R:"Read",W:"Write"}[z.r]??z.r}${z.i?" (inherited)":""}`)))],...x.ads?.["Zone.Identifier"]?[["Security",v("div",{},"This file came from another computer. ",v("button.btn.sm",{type:"button",onClick:()=>{delete x.ads["Zone.Identifier"],h?.note("unblocked",w),h?.set("unblocked",w),R.remove()}},"Unblock"))]]:[]]:o?[["Owner",x.u],["Publisher",x.pub??(/\.exe$/i.test(g)?"Unknown (not signed)":"-")]]:[["Owner",`${x.u} : ${x.g}`],["Permissions",`${Ze(x)}  (${wt(x)})`],["Inode",x.ino]]],R=v("div.f-props",{role:"dialog",ariaLabel:"Properties"},v("div.f-ph",{},Ne(g,x,40),v("b",{},g),v("button.ib",{type:"button",ariaLabel:"Close",onClick:()=>R.remove()},Ae("close",16))),v("dl",{},D.map(([z,A])=>[v("dt",{},z),v("dd",{},A)])));e.querySelector(".f-props")?.remove(),e.append(R),Xe(R,[{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:150}),R.querySelector("button").focus()},K=(g,w)=>{if(g.preventDefault(),g.stopPropagation(),w){O(w);let x=U(w,l),j=s.tryGet(x,{follow:!1});t.desk.menu(g,l===X?[{label:"Restore",run:()=>W.restore(w)},{label:"Delete for good",danger:!0,run:()=>W.del(w)},null,{label:"Properties",run:()=>ne(w)}]:[{label:"Open",run:()=>P(w)},j.t==="f"&&t.desk.apps.includes("hex")?{label:"Open in Hex Viewer",run:()=>t.desk.open("hex",{path:x})}:null,null,{label:"Cut",run:()=>{ce={path:x,cut:!0}}},{label:"Copy",run:()=>{ce={path:x}}},{label:"Rename",run:()=>W.rename(w)},{label:"Delete",danger:!0,run:()=>W.del(w)},null,{label:"Properties",run:()=>ne(w)}].filter((D,R,z)=>D||z[R-1]))}else t.desk.menu(g,l===X?[{label:"Empty recycle bin",danger:!0,off:!s.list(X).length,run:()=>{for(let[x]of s.list(X))h?.note("file-deleted",n.binFrom?.[x]??x),s.remove(X+"/"+x,null,{recursive:!0});h?.set("bin-emptied"),Le("close")}}]:[{label:"New folder",run:()=>W.mk(!0)},{label:"New text file",run:()=>W.mk(!1)},{label:"Paste",off:!ce,run:W.paste},null,{label:"Refresh",run:()=>M()}])},O=g=>{d=g;for(let w of $.querySelectorAll("[data-n]")){let x=w.dataset.n===g;w.classList.toggle("sel",x),w.setAttribute("aria-selected",x)}ie()},ie=()=>{let g=0;try{g=s.list(l,i()).filter(a).length}catch{}let w=d&&s.tryGet(U(d,l));he(E).append(v("span",{},`${g} item${g===1?"":"s"}`),w?v("span",{},`${d}${w.t==="f"?"  "+Q(s.size(w))+(s.size(w)<1024?" B":""):""}`):"",l===X&&g?v("button.btn.sm",{type:"button",onClick:()=>{for(let[x]of s.list(X))h?.note("file-deleted",n.binFrom?.[x]??x),s.remove(X+"/"+x,null,{recursive:!0});h?.set("bin-emptied"),Le("close")}},"Empty recycle bin"):"")},Y=(g,w,x)=>{if(yt())return;let j=null,D=null;vt(x,{threshold:7,start:()=>{j=v("div.f-ghost",{},Ne(g,s.get(U(g,l)),28),g),document.body.append(j),w.classList.add("ghosted")},move:(R,z,A)=>{j.style.transform=`translate(${A.clientX+10}px,${A.clientY+8}px)`,document.querySelector(".shield").style.pointerEvents="none";let N=document.elementFromPoint(A.clientX,A.clientY)?.closest("[data-drop]");document.querySelector(".shield").style.pointerEvents="",N!==D&&(D?.classList.remove("drop"),D=N&&N.dataset.drop!==U(g,l)&&N.dataset.drop!==l?N:null,D?.classList.add("drop"))},end:(R,z)=>{if(w.classList.remove("ghosted"),j?.remove(),D?.classList.remove("drop"),z&&D){let A=D.dataset.drop;try{if(A===X)return W.del(g);let N=U(g,A);if(s.exists(N))throw new ge("EEXIST");s.move(U(g,l),N,i()),Le("snap"),h?.note("dragged-file",N),h?.set("files.dragged")}catch(N){S(N,`Cannot move ${g}`)}}}})},M=g=>{s.exists(l)||(l=n.home),L.disabled=!u.length,k.disabled=!p.length,T.disabled=l==="/"||o&&l==="/C",he(y);let w=l.split("/").filter(Boolean),x=(A,N)=>v("button.crumb",{type:"button","data-drop":N,onClick:()=>H(N)},A);o||y.append(x("/","/"));let j="";w.forEach((A,N)=>{j+="/"+A,(N||!o)&&y.append(N?v("span.sep",{},Ae("fwd",12)):""),y.append(x(o&&!N?"C:":l===X&&N?"Recycle Bin":A,j))}),y.scrollLeft=1e4,he(C).append(...(n.places??[]).filter(([,A])=>A===X||s.exists(A)).map(([A,N])=>v("button.f-pl",{type:"button",class:N===l?"on":"","data-drop":N,onClick:()=>H(N)},Ne("x",{t:"d",mode:0},18),A)));let D=[],R=null;try{D=s.list(l,i())}catch(A){R=A}D=D.filter(a);let z={name:([A,N])=>(N.t==="d"?"0":"1")+A.toLowerCase(),date:([,A])=>A.m,type:([A,N])=>gt(A,N),size:([,A])=>A.t==="d"?-1:s.size(A)}[c[0]];D.sort((A,N)=>(z(A)<z(N)?-1:z(A)>z(N)?1:0)*c[1]),he($),$.className="f-list "+f,f==="list"&&$.append(v("div.f-head",{},[["name","Name"],["date","Modified"],["type","Type"],["size","Size"]].map(([A,N])=>v("button",{type:"button",onClick:()=>{c=[A,c[0]===A?-c[1]:1],M()}},N,c[0]===A?c[1]>0?" ▲":" ▼":"")))),R?$.append(v("p.f-empty",{},R.message)):D.length||$.append(v("p.f-empty",{},l===X?"The recycle bin is empty":"This folder is empty"));for(let[A,N]of D){let Jt=U(A,l),Ve=v("div.f-row",{role:"row",class:A===d?"sel":"","data-n":A,"data-drop":N.t==="d"?Jt:null,onPointerdown:Ee=>{Ee.target.closest("input")||(O(A),Y(A,Ve,Ee))},onDblclick:()=>P(A),onClick:Ee=>{Ee.pointerType==="touch"&&P(A)},onContextmenu:Ee=>K(Ee,A)},v("span.f-ic",{},Ne(A,N,f==="grid"?44:22),N.t==="l"?v("i.lnk",{},"↗"):""),v("span.f-n",{},A));f==="list"&&Ve.append(v("span.f-d",{},se("%d/%m/%Y %H:%M",N.m)),v("span.f-t",{},gt(A,N)),v("span.f-s",{},N.t==="d"?"":Q(s.size(N))+(s.size(N)<1024?" B":""))),$.append(Ve)}g&&Xe($,[{opacity:.3,transform:"translateX(10px)"},{opacity:1,transform:"none"}],{duration:160}),ie(),t.setTitle?.(l===X?"Recycle Bin":(w.at(-1)==="C"?"C:":w.at(-1))??"Files")};$.addEventListener("contextmenu",g=>{g.target.closest("[data-n]")||K(g,null)}),$.addEventListener("pointerdown",g=>{g.target.closest("[data-n],.f-head")||O(null)}),$.addEventListener("keydown",g=>{if(g.target!==$)return;let w=[...$.querySelectorAll("[data-n]")].map(D=>D.dataset.n),x=w.indexOf(d),j={ArrowDown:()=>O(w[Math.min(w.length-1,x+1)]),ArrowUp:()=>O(w[Math.max(0,x-1)]),Enter:()=>d&&P(d),Delete:()=>d&&W.del(d),F2:()=>d&&W.rename(d),Backspace:()=>!T.disabled&&H(le(l))}[g.key];j&&w.length&&(j(),g.preventDefault(),$.querySelector(".sel")?.scrollIntoView({block:"nearest"}))});let ae=0,me=s.on(()=>{cancelAnimationFrame(ae),ae=requestAnimationFrame(()=>{$.querySelector(".f-ren")||M()})});return M(),h?.note("listed",l),{close:me,open:g=>g.path&&H(g.path)}}};export{Fe as a,re as b,Ue as c,as as d,ls as e,ds as f,Se as g,En as h,Tn as i,gs as j,Mn as k,tn as l,Dn as m};
