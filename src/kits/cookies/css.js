export default `.jl{color:var(--ink);flex:1;min-height:0;overflow:auto;padding:14px 16px;font-size:14px}
.jl-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}
.jl-2>div{display:grid;gap:11px;align-content:start;min-width:0}
.jl label{display:grid;gap:5px;font-size:13px;font-weight:600}
.jl-in{width:100%;min-height:92px;padding:9px 11px;border:1px solid var(--line);border-radius:8px;background:var(--bg2);font:400 13px/1.5 var(--mono);resize:vertical;overflow-wrap:anywhere;color:var(--ink)}
.jl-key,.jl select{width:100%;height:36px;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg2);font:500 13.5px var(--mono);color:var(--ink)}
.jl-show{padding:9px 11px;border-radius:8px;background:var(--bg2);font:500 13px/1.6 var(--mono);overflow-wrap:anywhere;min-height:40px}
.jl-show:empty{display:none}
.jl .p0{color:#ff8a80}.jl .p1{color:#c9a3ff}.jl .p2,.jl .p3{color:#5cc8f5}
.jl h3{margin:0;font-size:13.5px}
.jl p{margin:0;line-height:1.5}
.jl-j{margin:0;padding:9px 11px;border-radius:8px;background:var(--bg2);font:400 13px/1.5 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere}
.jl-t{width:100%;font-size:12.5px;border-collapse:collapse}
.jl-t th{text-align:left;padding:4px 10px 4px 0;font:600 12.5px var(--mono);vertical-align:top;width:1%}
.jl-t td{padding:4px 8px 4px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere;vertical-align:top}
.jl-t td:last-child{color:var(--mut)}
.jl-sig{font-weight:600}
.jl-ok{color:var(--good)}.jl-bad{color:var(--bad)}
.jl-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.jl-row .btn,.jl .btn{justify-self:start;min-height:32px}
@container app (max-width: 660px){.jl-2{grid-template-columns:minmax(0,1fr)}}
`;
