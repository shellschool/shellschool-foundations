// What the mouse does in the browser, as calls to the simulator, and answers that the simulator can give by itself. For 12-packet-analysis.test.mjs. The real clicks are in tests/by-hand/12-packet-analysis.mjs
export const S = (o) => (l) => { for (const [k, v] of Object.entries(o)) l.st.kv[k] = v; }; export const said = (app, cmd, re) => async (l) => { const o = await l.run(cmd, app); await l.stop(app); return re.exec(o)?.[1] ?? `nothing in: ${o.slice(0, 300)}`; };
export const NODE = {
  '17-case-file/rep': S({ 'report.ok': true }),
  '16-wifi-frames/rule': S({ 'pk.rule': 'wlan.bssid == 00:c0:ca:9b:12:7e' }),
  '13-theft-and-movement/rep': S({ 'report.ok': true }),
  '12-beacons-and-tunnels/graph': S({ 'pk.stats': 'io', 'pk.iof': 'ip.addr == 198.51.100.177', 'pk.iostep': 60 }), '12-beacons-and-tunnels/button': S({ 'pk.button': 'dns.qry.name.len > 60' }),
  '11-scans-and-guesses/graph': S({ 'pk.stats': 'io', 'pk.iof': 'tcp.flags.syn == 1 && tcp.flags.ack == 0' }),
  '10-slow-network/column': S({ 'col.http.time': true }), '10-slow-network/rep': S({ 'report.ok': true }),
  '09-reading-tls/keys': S({ 'pk.decrypted': true, 'pk.keylog': '/home/learner/keys.log' }),
  '08-streams-and-objects/save': async (l, run) => { await run('tshark -r /srv/captures/thursday.pcap -q --export-objects ftp-data,.'); }, '08-streams-and-objects/list': S({ 'pk.objects': 'http' }), '08-streams-and-objects/picture': async (l, run) => { await run('tshark -r /srv/captures/thursday.pcap -q --export-objects http,objects'); }, '08-streams-and-objects/side': S({ 'pk.follow': 27, 'pk.followside': '1' }), '08-streams-and-objects/out': S({ 'pk.filter': '!(tcp.stream eq 27)' }),
  '07-statistics/graph': S({ 'pk.stats': 'io', 'pk.ioy': 'bytes', 'pk.iostep': 60 }), '07-statistics/split': S({ 'pk.iof': 'ip.addr == 198.51.100.210' }),
  '06-display-filters/click': S({ 'pk.filter': 'tls.handshake.extensions_server_name == "www.quayweather.example"' }), '06-display-filters/button': S({ 'pk.button': 'tcp.flags.syn == 1 && tcp.flags.ack == 0' }),
  '03-capture-filters/viewer': S({ 'pk.live': true, 'pk.capfilter': 'port 80 and not host 10.20.4.2' }),
  '02-first-capture/stop': S({ 'td.int': 8 }),
  '01-where-to-listen/own': async (l, run) => { await run('curl http://web01/'); S({ 'pk.source': 'pc1:eth0' })(l); }, '01-where-to-listen/local': async (l, run) => { await run('curl http://localhost:8080/'); S({ 'pk.source': 'pc1:lo' })(l); },
  '01-where-to-listen/tap': (l) => { l.net.cable('sensor:eth2 tap1:3'); l.net.topo(); },
  '05-packet-viewer/open': S({ 'pk.file': '/srv/captures/office.pcap' }), '05-packet-viewer/panes': S({ 'field.dns.qry.name': true }), '05-packet-viewer/column': S({ 'col.http.request.uri': true }), '05-packet-viewer/color': S({ 'pk.rule': 'dns.flags.rcode == 3' }), '05-packet-viewer/mark': S({ 'pk.marked': 1, 'pk.comment': 1 }), '05-packet-viewer/save': async (l, run) => { await run('editcap -a "38:Berth plan sent to the printer" /srv/captures/office.pcap office-notes.pcapng'); }, '05-packet-viewer/profile': S({ 'pk.profile': 'Web', 'pk.button': 'http.request' }),
};
export const SEE = {
  '01-where-to-listen/hub': said('old1', 'sudo tcpdump -n -i eth0 -c 5 port 80', /> (10\.20\.5\.13)\.80/), '01-where-to-listen/page': said('sensor', 'sudo tcpdump -n -i eth1 -c 6 host 10.20.4.42', /GET (\S+)/), '01-where-to-listen/nat': said('sensor', 'sudo tcpdump -n -i eth2 -c 6 host 203.0.113.20', /IP (192\.0\.2\.\d)\.\d+ > 203/),
};
export const BY_EYE = ['10-slow-network/blame', '08-streams-and-objects/hash', '07-statistics/way', '07-statistics/cause', '02-first-capture/date', '01-where-to-listen/blind'];
