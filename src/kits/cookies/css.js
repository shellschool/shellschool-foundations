export default `.tk{flex:1;min-height:0;overflow:auto;padding:14px 16px;font-size:14px}
.tk-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}
.tk-2>div{display:grid;gap:11px;align-content:start;min-width:0}
.tk label{display:grid;gap:5px;font-size:13px;font-weight:600}
.tk-in{width:100%;min-height:92px;padding:9px 11px;border:1px solid var(--line);border-radius:8px;background:var(--bg2);font:400 13px/1.5 var(--mono);resize:vertical;overflow-wrap:anywhere}
.tk-key,.tk select{width:100%;height:36px;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg2);font:500 13.5px var(--mono);color:inherit}
.tk-show{padding:9px 11px;border-radius:8px;background:var(--bg2);font:500 13px/1.6 var(--mono);overflow-wrap:anywhere;min-height:40px}
.tk-show:empty{display:none}
.tk .p0{color:#ff8a80}.tk .p1{color:#c9a3ff}.tk .p2,.tk .p3{color:#5cc8f5}
html[data-theme=light] .tk .p0{color:#b3261e}html[data-theme=light] .tk .p1{color:#6b2fb3}html[data-theme=light] .tk .p2,html[data-theme=light] .tk .p3{color:#0b6b8a}
.tk h3{margin:0;font-size:13.5px}
.tk p{margin:0;line-height:1.5}
.tk-j{margin:0;padding:9px 11px;border-radius:8px;background:var(--bg2);font:400 13px/1.5 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}
.tk-t{width:100%;font-size:12.5px;border-collapse:collapse}
.tk-t th{text-align:left;padding:4px 10px 4px 0;font:600 12.5px var(--mono);vertical-align:top;width:1%}
.tk-t td{padding:4px 8px 4px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere;vertical-align:top}
.tk-t td:last-child{color:var(--mut)}
.tk-sig{font-weight:600}
.tk-ok{color:var(--good)}.tk-bad{color:var(--bad)}
.tk-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.tk-row .btn,.tk .btn{justify-self:start;min-height:32px}
@container app (max-width: 660px){.tk-2{grid-template-columns:minmax(0,1fr)}}
`;
