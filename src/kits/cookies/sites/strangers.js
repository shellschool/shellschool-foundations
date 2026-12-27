// Pages of strangers, made for these labs. gifts.example: a page that links to the portal and shows a picture from it.
import { doc, head, html } from '../../web/sites/look.js';
const css = html`<link rel="stylesheet" href="/style.css">`, FOOT = 'A page of a stranger, made for this lab.';
export function gifts() { return { name: 'gifts', title: 'Gifts, a page of a stranger', hosts: ['gifts.example'], ip: '203.0.113.81', tls: { cn: 'gifts.example' }, rtt: 32, server: 'nginx', routes: [['GET /', (q, r) => r.html(doc({ title: 'Free gifts', header: head('Free gifts', []), head: css, body: html`<h1>Free gifts for people at Harbourline</h1><p>We know who you are:</p><p><img src="https://bridge.harbourline.lab/badge.svg" alt="Your badge" width="220" height="70"></p><p><a href="https://bridge.harbourline.lab/">Open your staff portal</a></p>`, foot: FOOT }))]] }; }
// win-a-boat.example: three classic forged requests against the portal. They work only while its settings are weak.
export function boat() {
  const B = 'https://bridge.harbourline.lab'; const p = (title, body) => (q, r) => r.html(doc({ title, header: head('Win a boat', [['The prize', '/'], ['Photos', '/photos'], ['Your ticket', '/ticket']]), head: css, body, foot: FOOT }));
  return { name: 'boat', title: 'Win a boat, a page of a stranger', hosts: ['win-a-boat.example'], ip: '203.0.113.82', tls: { cn: 'win-a-boat.example' }, rtt: 34, server: 'nginx', gzip: false, routes: [
    ['GET /', p('You have won', html`<h1>You have won a boat!</h1><p>One click, and it is yours.</p><form method="post" action="${B}/profile/email"><input type="hidden" name="email" value="captain@win-a-boat.example"><button>Claim my boat</button></form>`)],
    ['GET /photos', p('Photos', html`<h1>Photos of your boat</h1><p>The photographer is still at sea.</p><p><img src="${B}/leave/cancel?id=312" alt="Photo 1" width="240" height="120"></p>`)],
    ['GET /ticket', p('Your ticket', html`<h1>Your ticket</h1><p><a href="${B}/leave/cancel?id=311">Show me my ticket</a></p>`)],
  ] };
}
