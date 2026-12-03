import React from "react";
const { useState, useEffect, useRef, useMemo, useCallback, useReducer, useContext } = React;
const { createPortal } = ReactDOM;
/* Iconos SVG inline: 24x24, stroke currentColor, 1.75 */
const mkIcon = (body, name) => {
    const C = ({ size = 16, className = "", color, strokeWidth = 1.75, style }) => (<svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color || "currentColor"}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={{ flex: "none", ...style }}
        aria-hidden="true"
        focusable="false">
        {body}
    </svg>);
    C.displayName = name;
    return C;
};
const Compass = mkIcon(<React.Fragment>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z" />
</React.Fragment>, "Compass");
const Cube = mkIcon(<React.Fragment>
    <path d="M12 2.8l8 4.4v9.6l-8 4.4-8-4.4V7.2z" />
    <path d="M4 7.2l8 4.4 8-4.4" />
    <path d="M12 11.6v9.6" />
</React.Fragment>, "Cube");
const LayoutGrid = mkIcon(<React.Fragment>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
</React.Fragment>, "LayoutGrid");
const MapIcon = mkIcon(<React.Fragment>
    <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
    <path d="M9 3v15" />
    <path d="M15 6v15" />
</React.Fragment>, "MapIcon");
const MessageSquare = mkIcon(<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />, "MessageSquare");
const Monitor = mkIcon(<React.Fragment>
    <rect x="6" y="2" width="12" height="16" rx="2" />
    <path d="M12 18v4" />
    <path d="M8 22h8" />
    <path d="M9.5 6h5" />
</React.Fragment>, "Monitor");
const Headphones = mkIcon(<path
    d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />, "Headphones");
const Coins = mkIcon(<React.Fragment>
    <circle cx="8" cy="8" r="6" />
    <path d="M18.09 10.37A6 6 0 1 1 10.34 18" />
    <path d="M7 6h1v4" />
    <path d="M16.71 13.88l.7.71-2.82 2.82" />
</React.Fragment>, "Coins");
const Landmark = mkIcon(<React.Fragment>
    <path d="M3 22h18" />
    <path d="M6 18v-7" />
    <path d="M10 18v-7" />
    <path d="M14 18v-7" />
    <path d="M18 18v-7" />
    <path d="M12 2l8 5H4z" />
</React.Fragment>, "Landmark");
const Globe = mkIcon(<React.Fragment>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path
        d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
</React.Fragment>, "Globe");
const Command = mkIcon(<path
    d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />, "Command");
const PanelRightClose = mkIcon(<React.Fragment>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M15 3v18" />
    <path d="M8 9l3 3-3 3" />
</React.Fragment>, "PanelRightClose");
const PanelRightOpen = mkIcon(<React.Fragment>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M15 3v18" />
    <path d="M10 15l-3-3 3-3" />
</React.Fragment>, "PanelRightOpen");
const Search = mkIcon(<React.Fragment>
    <circle cx="11" cy="11" r="7.5" />
    <path d="M21 21l-4.35-4.35" />
</React.Fragment>, "Search");
const ArrowRight = mkIcon(<React.Fragment>
    <path d="M5 12h14" />
    <path d="M12 5l7 7-7 7" />
</React.Fragment>, "ArrowRight");
const ArrowUpRight = mkIcon(<React.Fragment>
    <path d="M7 17L17 7" />
    <path d="M7 7h10v10" />
</React.Fragment>, "ArrowUpRight");
const Check = mkIcon(<path d="M20 6L9 17l-5-5" />, "Check");
const X = mkIcon(<React.Fragment>
    <path d="M18 6L6 18" />
    <path d="M6 6l12 12" />
</React.Fragment>, "X");
const Play = mkIcon(<path d="M7 4l13 8-13 8z" />, "Play");
const Pause = mkIcon(<React.Fragment>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
</React.Fragment>, "Pause");
const RotateCcw = mkIcon(<React.Fragment>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
</React.Fragment>, "RotateCcw");
const Send = mkIcon(<React.Fragment>
    <path d="M22 2l-7 20-4-9-9-4z" />
    <path d="M22 2L11 13" />
</React.Fragment>, "Send");
const CornerDownLeft = mkIcon(<React.Fragment>
    <path d="M9 10l-5 5 5 5" />
    <path d="M20 4v7a4 4 0 0 1-4 4H4" />
</React.Fragment>, "CornerDownLeft");
const FolderOpen = mkIcon(<path
    d="M6 14l1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />, "FolderOpen");
const Lock = mkIcon(<React.Fragment>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
</React.Fragment>, "Lock");
const CreditCard = mkIcon(<React.Fragment>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <path d="M2 10h20" />
</React.Fragment>, "CreditCard");
const Phone = mkIcon(<path
    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />, "Phone");
const Plane = mkIcon(<path
    d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />, "Plane");
/* Marketing VIP · demo de agentes. Un solo archivo: React + Tailwind (utilidades core) + iconos SVG inline.
   Paleta editorial-operativa: lienzo #FAFAF5, superficies #FFFFFF, sutil #F2F2EC, tinta #14140F / #6E6E64, divisores 1px #D2D2C8.
   Datos de ejemplo: nombres, precios y cifras son ilustrativos.
   Estado único: React Context + useReducer (clients, trips, bankTransactions, auditLog). */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
.mv{font-family:'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',sans-serif;color:#14140F;background:#FAFAF5;font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums}
.mv *{box-sizing:border-box;min-width:0}
.ed{font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-weight:600;letter-spacing:-.025em;line-height:1.12;text-wrap:balance}
.mono-mv{font-weight:700;letter-spacing:-.025em}
.nm{font-family:'JetBrains Mono',ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums;white-space:nowrap;letter-spacing:-.01em}
.nm:not([class*="text-"]){font-size:.92em}
.tn{font-variant-numeric:tabular-nums;white-space:nowrap}
.cv{background:#FAFAF5}.sf{background:#FFFFFF}.sb{background:#F2F2EC}.inkbg{background:#14140F;color:#FAFAF5}
.ink{color:#14140F}.mut{color:#6E6E64}.lnk{color:#1D4ED8}
.bd{border:1px solid #D2D2C8}.bt{border-top:1px solid #D2D2C8}.bb{border-bottom:1px solid #D2D2C8}.bl{border-left:1px solid #D2D2C8}.br{border-right:1px solid #D2D2C8}
.dv>*+*{border-top:1px solid #D2D2C8}
.hv:hover{background:#F2F2EC}
:where(.mv) button{font:inherit;color:inherit;cursor:pointer;background:transparent;border:0;padding:0;text-align:inherit}
.mv button:disabled{cursor:default;opacity:.45}
.mv :focus-visible{outline:2px solid #1D4ED8;outline-offset:2px}
.mv .b1{background:#14140F;color:#FAFAF5;border-radius:6px;padding:8px 14px;font-weight:600;font-size:13px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.mv .b1:hover:not(:disabled){background:#2B2B24}
.mv .b2{background:#FFFFFF;border:1px solid #D2D2C8;border-radius:6px;padding:7px 12px;font-weight:500;font-size:13px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.mv .b2:hover:not(:disabled){background:#F2F2EC}
.inp{border:1px solid #D2D2C8;background:#fff;border-radius:6px;padding:9px 11px;font:inherit;font-size:15px;color:#14140F;width:100%}
.inp:focus{outline:2px solid #1D4ED8;outline-offset:-1px}
.lbl{font-size:12px;color:#6E6E64;font-weight:500}
.seg{display:inline-flex;border:1px solid #D2D2C8;border-radius:6px;overflow:hidden;background:#fff;position:relative}
.mv .seg>button{position:relative;z-index:1;background:transparent}
.mv .seg.pilled>button[aria-pressed=true]{background:transparent}
.segpill{position:absolute;top:0;bottom:0;left:0;width:0;background:#14140F;z-index:0;pointer-events:none;opacity:0}
.segpill.on{opacity:1;transition:transform .24s cubic-bezier(.22,1,.36,1),width .24s cubic-bezier(.22,1,.36,1)}
.shim{position:relative;overflow:hidden}
.shim::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:3;background:linear-gradient(100deg,rgba(242,242,236,0) 15%,rgba(242,242,236,.95) 50%,rgba(242,242,236,0) 85%);transform:translateX(-100%);animation:shim .5s cubic-bezier(.22,1,.36,1) forwards}
@keyframes shim{to{transform:translateX(100%)}}
.toast{position:fixed;right:20px;bottom:20px;z-index:60;width:340px;max-width:calc(100vw - 40px);background:#14140F;color:#FAFAF5;border-radius:8px;overflow:hidden;box-shadow:0 8px 24px rgba(20,20,15,.18);animation:tin .28s cubic-bezier(.22,1,.36,1)}
.toast .tbar{height:2px;background:rgba(250,250,245,.6);transform-origin:left;animation:tbar 3.5s linear forwards}
@keyframes tin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes tbar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.phone{width:248px;border:6px solid #14140F;border-radius:30px;background:#FAFAF5;overflow:hidden;flex:none}
.phone .pnotch{width:76px;height:16px;background:#14140F;border-radius:0 0 10px 10px;margin:0 auto}
.tday>*{opacity:0;animation:tdin .32s cubic-bezier(.22,1,.36,1) forwards}
.tday>*:nth-child(2){animation-delay:60ms}.tday>*:nth-child(3){animation-delay:120ms}.tday>*:nth-child(4){animation-delay:180ms}.tday>*:nth-child(5){animation-delay:240ms}
@keyframes tdin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.tday>*{opacity:1}.toast .tbar{transform:scaleX(.5)}}
.mv .seg button{padding:5px 11px;font-size:12.5px;color:#6E6E64}
.mv .seg button+button{border-left:1px solid #D2D2C8}
.mv .seg button[aria-pressed=true]{background:#14140F;color:#FAFAF5}
.rl{position:relative}
.tipx{position:absolute;left:54px;top:50%;transform:translateY(-50%);background:#14140F;color:#FAFAF5;font-size:12px;font-weight:500;padding:4px 8px;border-radius:4px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:60}
.rl:hover .tipx,.rl:focus-visible .tipx{opacity:1}
.ms{position:static;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:1px;background:#D2D2C8}
@media(max-width:760px){.ms{grid-template-columns:repeat(2,minmax(0,1fr))}}
.cq{container-type:inline-size}
.split{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);height:min(660px,calc(100vh - 140px));min-height:460px}
.split-l{min-height:0}
.chat>*{flex-shrink:0}
.s3d{position:relative;height:clamp(380px,58vh,600px);overflow:hidden;perspective:1600px;perspective-origin:50% 28%;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;background:var(--bg);transition:background-color .6s cubic-bezier(.22,1,.36,1)}
.s3d.drag{cursor:grabbing}
.s3d .cam{position:absolute;left:50%;top:56%;width:0;height:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.22,1,.36,1)}
.s3d .cam.live{transition:none}
.s3d .pl{position:absolute;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.22,1,.36,1)}
.s3d svg *{transition:fill .6s cubic-bezier(.22,1,.36,1),stroke .6s cubic-bezier(.22,1,.36,1)}
.s3d [role=button]{cursor:pointer}
.amb-dia{--bg:#E9EFEC;--sea:#D5E3E4;--seaLine:#BCD0D3;--deck:#FFFFFF;--deckLine:#AFAFA5;--hull:#F2F2EC;--land:#E8E3D3;--land2:#DCD5C0;--land3:#CBC2A7;--win:#D2D2C8;--txt:#14140F;--shadow:rgba(20,20,15,.22)}
.amb-atardecer{--bg:#F0E3D6;--sea:#E2CFBF;--seaLine:#CDB49F;--deck:#FFF7EE;--deckLine:#B8A493;--hull:#F3E9DD;--land:#E9D6BC;--land2:#DCC3A2;--land3:#CBAE87;--win:#F0BE85;--txt:#2A1E14;--shadow:rgba(90,50,20,.26)}
.amb-noche{--bg:#1B1F28;--sea:#222839;--seaLine:#34405C;--deck:#2A2F3B;--deckLine:#4C5468;--hull:#252A35;--land:#2E3340;--land2:#373D4C;--land3:#41485A;--win:#F5C451;--txt:#EDEDE6;--shadow:rgba(0,0,0,.45)}
.tag3d{position:absolute;white-space:nowrap;font-size:12px;font-weight:600;background:#FFFFFF;color:#14140F;border:1px solid #D2D2C8;border-radius:6px;padding:3px 8px}
.mv .pin3d{position:absolute;left:0;bottom:22px;transform:translateX(-50%);min-width:30px;height:30px;padding:0 9px;border-radius:999px;background:#FFFFFF;color:#14140F;border:1.5px solid #14140F;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;transition:background-color .2s cubic-bezier(.22,1,.36,1),color .2s cubic-bezier(.22,1,.36,1)}
.mv .pin3d.wide{font-weight:600}
.mv .pin3d[data-on="1"]{background:#14140F;color:#FAFAF5}
.stem3d{position:absolute;left:-.75px;bottom:0;width:1.5px;height:22px;background:#14140F}
.amb-noche .stem3d{background:#EDEDE6}
.amb-noche .mv .pin3d,.amb-noche .pin3d{border-color:#EDEDE6}
.yacht3d{position:absolute;transform:translate(-50%,-100%)}
.hint3d{background:rgba(255,255,255,.9);border:1px solid #D2D2C8;color:#6E6E64}
.xsplit{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr)}
.xside{border-left:1px solid #D2D2C8}
.xgrid{grid-template-columns:repeat(3,minmax(0,1fr))}
.x3d{display:grid;gap:20px;grid-template-columns:minmax(0,1fr) 340px;align-items:start}
.x3d>aside{position:sticky;top:16px}
@container (max-width:980px){.xsplit{grid-template-columns:minmax(0,1fr)}.xside{border-left:0;border-top:1px solid #D2D2C8}.xgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.x3d{grid-template-columns:minmax(0,1fr)}}
@container (max-width:620px){.xgrid{grid-template-columns:minmax(0,1fr)}}
.tcompact th,.tcompact td{padding-left:10px;padding-right:10px}
.mv .slash,.mv .slash li{background-color:#FFFFFF}
.mv .slash li[aria-selected=true]{background-color:#F2F2EC}
.cgrid{display:grid;gap:20px;grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:start}
@container (max-width:900px){.cgrid{grid-template-columns:minmax(0,1fr)}}
.cc{display:flex;align-items:stretch}
.cc{gap:0}
.cc-side{width:360px;max-width:360px;min-width:0;flex:none;border-left:1px solid #D2D2C8;overflow:hidden;opacity:1;transition:width .28s cubic-bezier(.22,1,.36,1),max-width .28s cubic-bezier(.22,1,.36,1),opacity .2s cubic-bezier(.22,1,.36,1),visibility 0s linear 0s}
.cc-side.off{width:0!important;max-width:0!important;min-width:0;padding:0!important;border:0!important;opacity:0;overflow:hidden;visibility:hidden;transition:width .28s cubic-bezier(.22,1,.36,1),max-width .28s cubic-bezier(.22,1,.36,1),opacity .15s linear,visibility 0s linear .28s}
.cc-in{width:359px;min-width:0}
.cc-in>*{padding-right:12px}
.cc-in>*>*{min-width:0}
@container (max-width:900px){.cc{flex-direction:column}.cc-side{width:auto;border-left:0;border-top:1px solid #D2D2C8}.cc-in{width:auto}.cc-side.off{display:none}}
@container (max-width:860px){.split{grid-template-columns:minmax(0,1fr);height:auto}.split-l{max-height:420px}.split-r{border-left:0!important;border-top:1px solid #D2D2C8;height:380px}}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes fadein{from{opacity:0}to{opacity:1}}
.arc-draw{animation:draw .3s ease-out both}
.arc-fade{animation:fadein .3s ease-out both}
.g2{display:grid;grid-template-columns:minmax(0,1fr) 340px}
.g2>aside{border-left:1px solid #D2D2C8}
@container (max-width:1040px){.g2{grid-template-columns:minmax(0,1fr)}.g2>aside{border-left:0;border-top:1px solid #D2D2C8}}
@media(max-width:1040px){.g2{grid-template-columns:minmax(0,1fr)}.g2>aside{border-left:0;border-top:1px solid #D2D2C8}}
.pal-in{outline:none!important;box-shadow:none!important;border:0!important;background:transparent}
.mv .pal-in:focus-visible{outline:none}
.pal-in::placeholder{color:#6E6E64;opacity:1}
.tbl{width:100%;border-collapse:collapse;font-size:13px}
.tbl th{text-align:left;font-weight:500;font-size:12px;color:#6E6E64;padding:8px 14px;border-bottom:1px solid #D2D2C8;background:#FAFAF5;white-space:nowrap}
.tbl td{padding:11px 14px;border-bottom:1px solid #D2D2C8;vertical-align:top}
.tbl tr:last-child td{border-bottom:0}
.tbl .r{text-align:right}
.scr{scrollbar-width:thin;scrollbar-color:#D2D2C8 transparent}
.kbd{font-family:'JetBrains Mono',monospace;font-size:11px;border:1px solid #D2D2C8;border-radius:4px;padding:0 5px;color:#6E6E64;background:#FAFAF5;line-height:18px}
@keyframes fi{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@keyframes vin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes rise{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes slidedown{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@keyframes warm{from{background-color:#FEF3C7}to{background-color:rgba(254,243,199,0)}}
@keyframes flow{from{stroke-dashoffset:.25}to{stroke-dashoffset:0}}
.vin{animation:vin .22s cubic-bezier(.22,1,.36,1) both}
.stg>*{animation:rise .24s cubic-bezier(.22,1,.36,1) both;animation-delay:min(calc(var(--i,0) * 35ms),250ms)}
.lognew{animation:slidedown .26s cubic-bezier(.22,1,.36,1) both,warm .9s cubic-bezier(.22,1,.36,1) both}
.flow{animation:flow 1.8s linear infinite}
.sflap{display:inline-flex;white-space:pre}
.sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.sflap>span:not(.sr){display:inline-block}
.flap{animation:flap .22s cubic-bezier(.22,1,.36,1) both;transform-origin:50% 50%;backface-visibility:hidden}
@keyframes flap{from{transform:perspective(240px) rotateX(-90deg);opacity:.15}to{transform:perspective(240px) rotateX(0);opacity:1}}
.wv{animation-name:wv;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
@keyframes wv{from{transform:scaleY(.12)}to{transform:scaleY(var(--h))}}
.draw{stroke-dasharray:1;stroke-dashoffset:0;animation:drawin .38s cubic-bezier(.22,1,.36,1) both}
.draw.d2{animation-delay:.18s}
@keyframes drawin{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.bpass{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 150px;background:#FFFFFF;border:1px solid #D2D2C8;border-radius:12px;overflow:hidden}
.bp-main{padding:16px 18px}
.bp-stub{padding:16px 16px;border-left:1.5px dashed #D2D2C8;background:#FFFFFF}
.bpass::before,.bpass::after{content:"";position:absolute;right:142px;width:16px;height:16px;border-radius:50%;background:#FAFAF5;border:1px solid #D2D2C8}
.bpass::before{top:-9px}.bpass::after{bottom:-9px}
@container (max-width:560px){.bpass{grid-template-columns:minmax(0,1fr)}.bp-stub{border-left:0;border-top:1.5px dashed #D2D2C8}.bpass::before,.bpass::after{display:none}}
.mv .b1,.mv .b2,.mv .seg button{transition:background-color .15s cubic-bezier(.22,1,.36,1),color .15s cubic-bezier(.22,1,.36,1),transform .15s cubic-bezier(.22,1,.36,1),border-color .15s cubic-bezier(.22,1,.36,1)}
.mv .b1:active:not(:disabled),.mv .b2:active:not(:disabled){transform:scale(.98)}
.fi{animation:fi .18s ease-out}
@media (prefers-reduced-motion:reduce){.mv *,.mv *::before,.mv *::after{animation:none!important;transition:none!important}}
`;
/* ---------- utilidades ---------- */
const fmt = n => (n < 0 ? "−$" : "$") + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const pad = n => String(n).padStart(2, "0");
const hhmm = () => { const d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = a => a[Math.floor(Math.random() * a.length)];
let _id = 0;
const uid = () => ++_id;
const SEM = { ok: "#10B981", warn: "#F59E0B", bad: "#EF4444", act: "#3B82F6", off: "#B4B4AA", ink: "#14140F" };
/* IA opcional: usa Claude si el entorno lo ofrece, si no la demo sigue en modo guion */
const AI = { s: null, ready: false };
function initAI(cb) {
    try {
        const c = typeof window !== "undefined" ? window.claude : null;
        if (c && c.use)
            c.use("sample").then(s => { AI.s = s; AI.ready = true; cb(!!s || !!c.complete); }).catch(() => { AI.ready = true; cb(!!c.complete); });
        else {
            AI.ready = true;
            cb(!!(c && c.complete));
        }
    }
    catch (e) {
        cb(false);
    }
}
async function askClaude(prompt) {
    try {
        if (AI.s) {
            const r = await AI.s(prompt, { modelTier: "quick", cache: false });
            return (r && r.text) || null;
        }
        if (window.claude && window.claude.complete)
            return await window.claude.complete(prompt);
    }
    catch (e) {
        if (e && e.code === "not_granted")
            AI.s = null;
    }
    return null;
}
/* ---------- catálogo (proveedores y destinos) ---------- */
const DEST = {
    cancun: { c: "CUN", lat: 21.04, lng: -86.87, n: "Cancún y Riviera Maya", kw: /canc[uú]n|riviera|m[eé]xico/i, tags: ["playa", "familia"], vuelo: 640, h: 5.5, directo: true, air: ["Copa", "Avianca", "Aeroméxico"], hot: [["Coral Maya Family Resort", 4, 210, "Club de niños, todo incluido"], ["Azul Kanté Resort", 5, 340, "Frente al mar, todo incluido premium"], ["Casa Ceiba Boutique", 4, 180, "Boutique en Playa del Carmen"]], trend: "sube" },
    crucero: { c: "MIA", lat: 25.79, lng: -80.29, n: "Crucero por el Caribe", kw: /crucero/i, tags: ["romantico", "familia"], vuelo: 520, h: 4.5, directo: false, air: ["Avianca", "American", "Copa"], hot: [["Royal Caribbean · cabina interior", 4, 260, "8 noches, Cozumel, Gran Caimán y Nassau"], ["Royal Caribbean · vista al mar", 4, 295, "Ventana panorámica en cubierta 9"], ["Royal Caribbean · suite con balcón", 5, 360, "Balcón privado en cubierta 9"]], trend: "estable" },
    galapagos: { c: "GPS", lat: -0.45, lng: -90.27, n: "Galápagos", kw: /gal[aá]pagos/i, tags: ["aventura", "familia"], vuelo: 560, h: 2.5, directo: true, air: ["LATAM", "Avianca", "LATAM"], hot: [["Galápagos Habitat Boutique", 4, 290, "Hotel boutique en Santa Cruz"], ["Finch Bay Hotel", 5, 380, "Frente a Puerto Ayora"], ["Yate Anahí", 5, 620, "Crucero de expedición, 5 noches"]], trend: "sube" },
    madrid: { c: "MAD", lat: 40.47, lng: -3.56, n: "Madrid y España", kw: /madrid|españa|espana/i, tags: ["cultura", "romantico"], vuelo: 980, h: 11, directo: true, air: ["Air Europa", "Iberia", "Iberia"], hot: [["Gran Vía Palace", 5, 320, "Junto a Gran Vía"], ["Hotel Urban Letras Boutique", 4, 210, "Boutique en el Barrio de las Letras"], ["Casa Malasaña", 3, 140, "Apartamentos con cocina"]], trend: "estable" },
    puntacana: { c: "PUJ", lat: 18.57, lng: -68.36, n: "Punta Cana", kw: /punta cana|dominicana|caribe/i, tags: ["playa", "familia", "romantico"], vuelo: 720, h: 6, directo: false, air: ["Copa", "Avianca", "Arajet"], hot: [["Palma Real Beach", 4, 190, "Todo incluido, parque acuático"], ["Bávaro Azul Suites", 5, 310, "Solo adultos, frente al mar"], ["Cabeza de Toro Lodge", 3, 130, "Económico, cerca de la playa"]], trend: "estable" },
    grecia: { c: "ATH", lat: 37.94, lng: 23.94, n: "Grecia e islas", kw: /grecia|santorini|mykonos|atenas/i, tags: ["romantico", "cultura", "playa"], vuelo: 1290, h: 17, directo: false, air: ["Iberia", "KLM", "Turkish Airlines"], hot: [["Caldera Blanca Suites", 5, 360, "Piscina privada en Santorini"], ["Plaka Stoa Hotel", 4, 170, "A pasos de la Acrópolis"], ["Mykonos Vento Boutique", 4, 240, "Vista al mar, desayuno incluido"]], trend: "baja" },
    italia: { c: "FCO", lat: 41.8, lng: 12.25, n: "Italia a tu ritmo", kw: /italia|roma|florencia|venecia|toscana/i, tags: ["cultura", "romantico"], vuelo: 1180, h: 15, directo: false, air: ["Iberia", "Air Europa", "KLM"], hot: [["Palazzo Navona", 4, 230, "Centro histórico de Roma"], ["Villa dei Cipressi", 5, 380, "Villa toscana con viñedo"], ["Ca’ Rialto Boutique", 3, 160, "Junto al Gran Canal"]], trend: "sube" },
    japon: { c: "NRT", lat: 35.77, lng: 140.39, n: "Japón esencial", kw: /jap[oó]n|tokio|kioto|osaka/i, tags: ["cultura", "aventura"], vuelo: 1750, h: 24, directo: false, air: ["Aeroméxico", "United", "Air Canada"], hot: [["Shinjuku Sora Hotel", 4, 220, "Onsen en la azotea"], ["Ryokan Higashiyama", 5, 410, "Ryokan tradicional en Kioto"], ["Namba Stay", 3, 130, "Práctico, junto al metro"]], trend: "sube" },
    dubai: { c: "DXB", lat: 25.25, lng: 55.36, n: "Dubái y Abu Dabi", kw: /dub[aá]i|emiratos|abu dhabi|abu dabi/i, tags: ["lujo", "aventura"], vuelo: 1420, h: 20, directo: false, air: ["Turkish Airlines", "KLM", "Emirates"], hot: [["Marina Skyline", 4, 210, "En Dubai Marina"], ["Palm Aurum Resort", 5, 460, "Playa privada en la Palmera"], ["Creek Heritage Inn", 3, 120, "Barrio histórico"]], trend: "estable" },
    orlando: { c: "MCO", lat: 28.43, lng: -81.31, n: "Orlando y parques", kw: /orlando|disney|parques|miami/i, tags: ["familia"], vuelo: 560, h: 6.5, directo: false, air: ["Copa", "American", "Avianca"], hot: [["Lake Buena Vista Suites", 4, 190, "Transporte gratis a los parques"], ["Celebration Grand", 5, 330, "Suite familiar con cocina"], ["Kissimmee Inn", 3, 110, "Económico, con piscina"]], trend: "sube" },
    bali: { c: "DPS", lat: -8.75, lng: 115.17, n: "Bali", kw: /bali|indonesia/i, tags: ["romantico", "playa", "lujo"], vuelo: 1690, h: 30, directo: false, air: ["Turkish Airlines", "KLM", "Qatar Airways"], hot: [["Ubud Canopy Villas", 5, 350, "Villa con piscina infinita"], ["Seminyak Tide Boutique", 4, 180, "A una cuadra de la playa"], ["Nusa Garden Stay", 3, 110, "Tranquilo y bien ubicado"]], trend: "baja" },
};
const UIO = { c: "UIO", lat: -0.13, lng: -78.36 };
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function parseQuery(t) {
    const q = {};
    t = String(t || "");
    for (const k in DEST)
        if (DEST[k].kw.test(t)) {
            q.dest = k;
            break;
        }
    const m = MESES.find(x => new RegExp(x, "i").test(t));
    if (m)
        q.mes = m[0].toUpperCase() + m.slice(1);
    else if (/semana santa/i.test(t))
        q.mes = "Marzo";
    else if (/navidad|fin de a[ñn]o/i.test(t))
        q.mes = "Diciembre";
    const a = t.match(/(\d+)\s*adult/i);
    if (a)
        q.ad = +a[1];
    else if (/hermana|espos|pareja|novi|somos (2|dos)|para (2|dos)/i.test(t))
        q.ad = 2;
    const n = t.match(/(\d+|dos|tres|un)\s*ni[ñn]/i);
    if (n)
        q.ni = ({ dos: 2, tres: 3, un: 1 })[n[1].toLowerCase()] || +n[1];
    let b = t.match(/\$?\s?(\d{1,2})[.,](\d{3})\b/);
    if (b)
        q.max = +(b[1] + b[2]);
    else {
        b = t.match(/(\d{1,2})\s*mil/i);
        if (b)
            q.max = +b[1] * 1000;
    }
    if (/directo|sin escalas/i.test(t))
        q.directo = true;
    if (/playa|mar\b|sol\b/i.test(t))
        q.tag = "playa";
    else if (/rom[aá]ntic|luna de miel|aniversario/i.test(t))
        q.tag = "romantico";
    else if (/ni[ñn]|familia/i.test(t))
        q.tag = "familia";
    else if (/cultura|museo|historia/i.test(t))
        q.tag = "cultura";
    const nn = t.match(/(\d+)\s*noches/i);
    if (nn)
        q.noches = +nn[1];
    return q;
}
function pickDest(q) {
    if (q.dest && DEST[q.dest])
        return q.dest;
    const tag = q.tag || (q.ni ? "familia" : null);
    const pool = Object.keys(DEST).filter(k => k !== "crucero" && (!tag || DEST[k].tags.includes(tag)) && !(q.exclude || []).includes(k) && (!q.directo || DEST[k].directo));
    return pool[0] || "cancun";
}
function searchTrip(q) {
    const key = pickDest(q), d = DEST[key], ad = q.ad || 2, ni = q.ni || 0, noches = q.noches || 7;
    const rooms = Math.ceil(ad / 2) + (ni > 2 ? 1 : 0), fpax = ad + 0.8 * ni;
    const flights = [
        { tag: "Mejor precio", air: d.air[0], esc: d.directo ? 1 : 2, dur: d.h + 3.5, pp: d.vuelo, hora: "06:10" },
        { tag: "Más rápido", air: d.air[1], esc: d.directo ? 0 : 1, dur: d.h, pp: Math.round(d.vuelo * 1.22), hora: "13:45" },
        { tag: "Recomendado", air: d.air[2], esc: d.directo ? 0 : 1, dur: d.h + 1, pp: Math.round(d.vuelo * 1.08), hora: "08:20" },
    ].map(f => ({ ...f, total: Math.round(f.pp * fpax) }));
    const hotels = d.hot.map(h => ({ n: h[0], st: h[1], pn: h[2], perk: h[3], total: h[2] * noches * rooms, parity: parityOf(h[0]) }));
    return { key, d, ad, ni, noches, rooms, mes: q.mes || "Febrero", max: q.max || null, flights, hotels, count: { v: 180 + key.length * 17, h: 60 + key.length * 9 } };
}
const durTxt = h => Math.floor(h) + " h " + (h % 1 ? "30" : "00");
const parityOf = name => ["parity", "undercut", "higher"][[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3];
const PARITY = { parity: ["Igual que portales públicos", "ok"], undercut: ["Más barato que portales públicos", "act"], higher: ["Más caro que portales públicos", "warn"] };
/* ---------- entidades ---------- */
const li = (kind, desc, supplier, netCost, sellPrice, rateParity = "parity") => ({ id: "li" + uid(), kind, desc, supplier, netCost, sellPrice, marginAmount: sellPrice - netCost, marginPct: +((sellPrice - netCost) / sellPrice * 100).toFixed(1), rateParity });
function buildItems(r, s) {
    const f = r.flights[s.f], h = r.hotels[s.h], pax = r.ad + r.ni;
    return [
        li("vuelo", `UIO → ${r.d.c} · ${pax} pax · ${f.tag.toLowerCase()}`, f.air, Math.round(f.total * 0.9), f.total),
        li("hotel", `${h.n} · ${r.noches} noches · ${r.rooms} hab.`, h.n, Math.round(h.total * 0.84), h.total, h.parity),
        li("traslados", "Traslados aeropuerto–hotel", "Transfers VIP", Math.round(pax * 60 * 0.7), pax * 60),
        li("seguro", "Seguro de viaje", "Assist Card", Math.round(pax * 75 * 0.6), pax * 75),
    ];
}
const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
const tTotal = t => sum(t.lineItems, l => l.sellPrice);
const tNet = t => sum(t.lineItems, l => l.netCost);
const tMargin = t => tTotal(t) - tNet(t);
const paidOf = (s, pnr) => sum(s.bankTransactions.filter(x => x.pnr === pnr && x.status === "auto"), x => x.gross || x.amount);
const balOf = (s, t) => Math.max(0, tTotal(t) - paidOf(s, t.pnr));
const clientOf = (s, id) => s.clients.find(c => c.id === id);
const tripOf = (s, pnr) => s.trips.find(t => t.pnr === pnr);
const nextPnr = s => "MV-0" + (Math.max(...s.trips.map(t => +t.pnr.slice(3))) + 1);
const ST = { lead: ["Lead", "off"], quoted: ["Cotizado", "warn"], held: ["Bloqueado", "warn"], deposited: ["Abonado", "act"], ticketed: ["Emitido", "ok"], in_travel: ["En viaje", "ink"] };
const ORDER = ["lead", "quoted", "held", "deposited", "ticketed", "in_travel"];
const isQuote = st => st === "quoted" || st === "held";
const COMM = 0.03;
const dShort = iso => { const d = new Date(iso + "T12:00:00"); return d.getDate() + " " + MESES[d.getMonth()].slice(0, 3) + " " + String(d.getFullYear()).slice(2); };
const CLIENTS0 = [
    { id: "sofia", name: "Sofía Guerrero", city: "Cuenca", kind: "vip", points: 4200, since: 2021, prefs: "Ventana, hoteles boutique, vuelos de mañana", travelsWith: "Su hermana", history: ["japon", "italia"], seller: "gabriela", source: "Cliente recurrente" },
    { id: "roberto", name: "Roberto Jácome", city: "Quito", kind: "prospecto", points: 0, since: 2026, prefs: "Cabina con balcón; celebra el cumpleaños 60 de su esposa", travelsWith: "Su esposa", history: [], seller: "gabriela", source: "WhatsApp → call center" },
    { id: "cordero", name: "Familia Cordero", city: "Quito", kind: "familia", points: 3100, since: 2022, prefs: "Todo incluido, actividades para niños", travelsWith: "2 adultos, 2 niños", history: ["orlando", "puntacana"], seller: "daniela", source: "Web mvevip.com" },
    { id: "altavista", name: "Altavista Cia. Ltda.", city: "Quito", kind: "corporativo", points: 0, since: 2024, prefs: "Factura a la empresa; un solo responsable", travelsWith: "Equipo comercial (18)", history: ["cancun"], seller: "marco", source: "Cuenta corporativa", ruc: "1791234567001" },
    { id: "santiago", name: "Santiago R.", city: "Quito", kind: "lead", points: 0, since: 2026, prefs: "Interés en Cancún", travelsWith: "Por definir", history: [], seller: "esteban", source: "Kiosco UIO", prize: "10% en tu próximo viaje", prizeCode: "VIP-7K2Q", createdAt: "09:20" },
];
const TRIPS0 = [
    { pnr: "MV-0401", clientId: "sofia", origin: "UIO", destKey: "dubai", status: "ticketed", departs: "2026-12-14", pax: 2, seller: "gabriela", lineItems: [li("vuelo", "UIO → DXB · 2 pax", "Emirates", 2480, 2760), li("hotel", "Palm Aurum Resort · 7 noches", "Palm Aurum Resort", 3120, 3640, "undercut"), li("traslados", "Traslados privados", "Transfers VIP Dubái", 180, 240), li("seguro", "Seguro de viaje", "Assist Card", 96, 140)] },
    { pnr: "MV-0415", clientId: "altavista", origin: "UIO", destKey: "cancun", status: "in_travel", departs: "2026-11-29", pax: 18, seller: "marco", lineItems: [li("vuelo", "UIO → CUN · 18 pax", "Copa", 14400, 16200), li("hotel", "Azul Kanté Resort · 4 noches", "Azul Kanté Resort", 21600, 24300), li("evento", "Salón para convención", "Azul Kanté Resort", 1800, 2600), li("traslados", "Traslados de grupo", "Transfers VIP", 900, 1300)] },
    { pnr: "MV-0426", clientId: "roberto", origin: "UIO", destKey: "crucero", status: "quoted", departs: "2027-10-12", pax: 2, seller: "gabriela", lineItems: [li("vuelo", "UIO → MIA · 2 pax", "Avianca", 1040, 1180), li("crucero", "8 noches, cabina con balcón", "Royal Caribbean", 3860, 4320, "higher"), li("seguro", "Cobertura médica ampliada", "Assist Card", 210, 340)] },
    { pnr: "MV-0430", clientId: "cordero", origin: "UIO", destKey: "puntacana", status: "deposited", departs: "2027-02-10", pax: 4, seller: "daniela", lineItems: [li("vuelo", "UIO → PUJ · 4 pax", "Copa", 2520, 2880), li("hotel", "Palma Real Beach · 7 noches", "Palma Real Beach", 4900, 5600), li("traslados", "Traslados aeropuerto–hotel", "Transfers VIP", 160, 220), li("seguro", "Seguro familiar", "Assist Card", 180, 300)] },
    { pnr: "MV-0438", clientId: "sofia", origin: "UIO", destKey: "galapagos", status: "quoted", departs: "2027-03-20", pax: 2, seller: "gabriela", lineItems: [li("vuelo", "UIO → GPS · 2 pax", "LATAM", 980, 1120), li("crucero", "Yate Anahí · 5 noches, cabina doble", "Yate Anahí", 6200, 7100, "undercut"), li("tasa", "Ingreso al Parque Nacional y TCT", "Parque Nacional Galápagos", 480, 480), li("seguro", "Seguro de viaje", "Assist Card", 96, 150)] },
    { pnr: "MV-0442", clientId: "santiago", origin: "UIO", destKey: "cancun", status: "lead", departs: null, pax: 2, seller: "esteban", lineItems: [] },
];
const TX0 = [
    { id: "t1", date: "26 nov", bank: "Banco Pichincha", ref: "TRF 88199340", payer: "GUERRERO SOFIA", amount: 2034, status: "auto", conf: 99, pnr: "MV-0401", why: "30% exacto de la reserva", sriStatus: "facturado" },
    { id: "t2", date: "28 nov", bank: "Banco Pichincha", ref: "TRF 88213407", payer: "GUERRERO SOFIA", amount: 4746, status: "auto", conf: 99, pnr: "MV-0401", why: "Saldo total; MV-0401 en el concepto", sriStatus: "facturado" },
    { id: "t3", date: "29 nov", bank: "Produbanco", ref: "TRF 19004456", payer: "CORDERO JARAMILLO M", amount: 2700, status: "auto", conf: 98, pnr: "MV-0430", why: "30% exacto de la cotización", sriStatus: "facturado" },
    { id: "t4", date: "29 nov", bank: "Produbanco", ref: "TRF 19004471", payer: "CORDERO JARAMILLO M", amount: 2700, status: "sug", conf: 38, pnr: "MV-0430", flag: "duplicate", why: "Mismo pagador y monto que TRF 19004456, 4 min después: posible duplicado", sriStatus: "pendiente" },
    { id: "t5", date: "30 nov", bank: "Datafast", ref: "VCH 664120", payer: "CORDERO M · VISA", amount: 1724.4, gross: 1800, fee: 75.6, status: "sug", conf: 86, pnr: "MV-0430", flag: "fee", why: "Cuota de $1.800 con tarjeta; Datafast liquidó neto de comisión 4,2% ($75,60)", sriStatus: "pendiente" },
    { id: "t6", date: "25 nov", bank: "Banco del Pacífico", ref: "TRF 30981177", payer: "ALTAVISTA CIA LTDA", amount: 13320, status: "auto", conf: 99, pnr: "MV-0415", why: "30% del incentivo; RUC coincide", sriStatus: "facturado" },
    { id: "t7", date: "01 dic", bank: "Banco del Pacífico", ref: "TRF 30990412", payer: "ALTAVISTA CIA LTDA", amount: 29970, gross: 31080, retention: 1110, status: "sug", conf: 80, pnr: "MV-0415", flag: "retention", why: "Saldo de $31.080 menos retención en la fuente de $1.110; falta el comprobante de retención", sriStatus: "pendiente" },
    { id: "t8", date: "01 dic", bank: "Banco Guayaquil", ref: "DEP 55120981", payer: "DEPÓSITO EN VENTANILLA", amount: 1752, status: "none", conf: 0, pnr: null, why: "Sin nombre ni referencia", sriStatus: "pendiente" },
    { id: "t9", date: "30 nov", bank: "Banco del Pacífico", ref: "DEP 10338821", payer: "DEPÓSITO CAJERO", amount: 540, status: "none", conf: 0, pnr: null, why: "Sin nombre ni referencia", sriStatus: "pendiente" },
];
const SELLERS0 = [
    { id: "marco", n: "Marco T.", ventas: 98400, com: 2952, meta: 110000 }, { id: "gabriela", n: "Gabriela R.", ventas: 91200, com: 2736, meta: 100000 }, { id: "andres", n: "Andrés V.", ventas: 84700, com: 2541, meta: 100000 },
    { id: "daniela", n: "Daniela P.", ventas: 79900, com: 2397, meta: 100000 }, { id: "paola", n: "Paola M.", ventas: 71300, com: 2139, meta: 90000 }, { id: "luis", n: "Luis C.", ventas: 66800, com: 2004, meta: 90000 },
    { id: "veronica", n: "Verónica S.", ventas: 58200, com: 1746, meta: 80000 }, { id: "esteban", n: "Esteban N.", ventas: 49500, com: 1485, meta: 80000 }, { id: "camila", n: "Camila F.", ventas: 42100, com: 1263, meta: 70000 },
];
const FLOOR0 = [
    { id: "gabriela", st: "call", secs: 0, topic: "Crucero · Roberto Jácome (MV-0426)" }, { id: "marco", st: "call", secs: 312, topic: "Altavista en Cancún: cambio de habitación (MV-0415)" },
    { id: "daniela", st: "wrap", secs: 40, topic: "Resumen de MV-0430" }, { id: "paola", st: "call", secs: 655, topic: "Reclamo por cambio de vuelo", alert: true },
    { id: "andres", st: "free", secs: 0, topic: "Disponible" }, { id: "luis", st: "call", secs: 128, topic: "Orlando · familia de 5" }, { id: "esteban", st: "free", secs: 0, topic: "Disponible" },
];
const AUDIT0 = [
    ["10:05", "web-buscador", "read", "accepted", "Comparó 12 tarifas hoteleras contra portales públicos"],
    ["09:20", "kiosco-uio", "write", "accepted", "Lead Santiago R. creado con viaje MV-0442 (Cancún)", "santiago"],
    ["08:16", "bancos", "write", "prepared", "Propuso 3 conciliaciones para aprobación humana"],
    ["08:16", "bancos", "write", "accepted", "Concilió 4 movimientos con confianza de 98% o más"],
    ["08:15", "bancos", "read", "accepted", "Descargó 9 movimientos de 5 bancos"],
    ["08:02", "erp-core", "read", "accepted", "Sincronizó 5 clientes y 6 viajes"],
].map(a => ({ id: "a" + uid(), ts: a[0], agent: a[1], type: a[2], hitl: a[3], summary: a[4], clientId: a[5] || null }));
const INITIAL = { treasury: { opening: 18500 }, clients: CLIENTS0, trips: TRIPS0, bankTransactions: TX0, auditLog: AUDIT0, sellers: SELLERS0, floor: FLOOR0, stats: { personas: 148, juegos: 3 }, ui: { focus: "sofia", exp: null } };
/* ---------- reducer ---------- */
const audit = (s, agent, type, hitl, summary, clientId = null) => ({ ...s, auditLog: [{ id: "a" + uid(), ts: hhmm(), agent, type, hitl, summary, clientId, live: true }, ...s.auditLog].slice(0, 120) });
const setTrip = (s, pnr, f) => ({ ...s, trips: s.trips.map(t => t.pnr === pnr ? f(t) : t) });
const setTx = (s, id, f) => ({ ...s, bankTransactions: s.bankTransactions.map(t => t.id === id ? f(t) : t) });
function reducer(s, a) {
    switch (a.type) {
        case "UI": return { ...s, ui: { ...s.ui, ...a.ui } };
        case "STAT": return { ...s, stats: { ...s.stats, [a.k]: s.stats[a.k] + 1 } };
        case "AUDIT": return audit(s, a.agent, a.kind, a.hitl, a.summary, a.clientId);
        case "QUOTE_UPSERT": {
            const c = clientOf(s, a.clientId), exists = tripOf(s, a.pnr);
            const base = { destKey: a.destKey, pax: a.pax, departs: a.departs, lineItems: a.items, status: "quoted" };
            let n = exists ? setTrip(s, a.pnr, t => ({ ...t, ...base })) : { ...s, trips: [...s.trips, { pnr: a.pnr, clientId: a.clientId, origin: "UIO", seller: c.seller || "gabriela", ...base }] };
            n = audit(n, "erp-core", "read", "accepted", `Perfil de ${c.name} leído: ${c.prefs}`, c.id);
            n = audit(n, "web-buscador", "read", "accepted", `Vuelos UIO → ${DEST[a.destKey].c} y hoteles consultados; paridad verificada`, c.id);
            return audit(n, "concierge", "write", "prepared", `Cotización ${a.pnr} ${exists ? "actualizada" : "creada"}${a.via === "explorar" ? " desde Explorar y Cotizar" : a.via === "3d" ? " desde Explorar en 3D" : ""}: ${fmt(sum(a.items, l => l.sellPrice))}`, c.id);
        }
        case "CLIENT_ADD": return clientOf(s, a.client.id) ? s : audit({ ...s, clients: [...s.clients, a.client] }, "web-buscador", "write", "accepted", `Nuevo viajero desde Explorar y Cotizar: ${a.client.name}`, a.client.id);
        case "HITL_PREPARE": {
            const n = setTrip(s, a.pnr, t => ({ ...t, lineItems: a.items })), tot = sum(a.items, l => l.sellPrice), mg = sum(a.items, l => l.marginAmount);
            return audit(n, "concierge", "write", "prepared", `Reserva ${a.pnr} preparada (${a.mode === "deposit" ? "depósito 30% de " + fmt(tot * 0.3) : "bloqueo de tarifa 24 h"}); venta ${fmt(tot)}, margen ${(mg / tot * 100).toFixed(1)}%`, a.clientId);
        }
        case "HITL_REVIEW": return audit(s, "concierge", "read", "accepted", a.summary, a.clientId);
        case "QUOTE_HOLD_CONFIRM": {
            const n = setTrip(s, a.pnr, t => ({ ...t, lineItems: a.items, status: "held", hold: a.until }));
            return audit(n, "concierge", "write", "confirmed", `Asesor confirmó el bloqueo de ${a.pnr} hasta el ${a.until}; sin cobro`, a.clientId);
        }
        case "WA_SEND": return audit(s, "concierge", "write", "accepted", `Propuesta ${a.pnr} por ${fmt(a.total)} enviada por WhatsApp (sin costos internos)`, a.clientId);
        case "QUOTE_HOLD": return audit(s, "concierge", "write", "prepared", `Tarifa aérea de ${a.pnr} bloqueada 24 h`, a.clientId);
        case "QUOTE_CONFIRM": {
            const t = tripOf(s, a.pnr), c = clientOf(s, t.clientId), total = sum(a.items, l => l.sellPrice), dep = Math.round(total * 0.3), fee = +(dep * 0.042).toFixed(2);
            let n = setTrip(s, a.pnr, x => ({ ...x, lineItems: a.items, status: "deposited", hold: null, channel: "ia" }));
            n = { ...n, bankTransactions: [{ id: "t" + uid(), date: "Hoy", bank: "Datafast", ref: a.ref, payer: c.name.toUpperCase(), amount: +(dep - fee).toFixed(2), gross: dep, fee, status: "auto", conf: 99, pnr: a.pnr, flag: "fee", why: "Abono 30% por link del concierge; comisión Datafast 4,2% registrada", sriStatus: "pendiente" }, ...n.bankTransactions] };
            n = audit(n, "concierge", "write", "confirmed", `Clienta confirmó ${a.pnr} y autorizó el abono de ${fmt(dep)}`, c.id);
            n = audit(n, "bancos", "write", "accepted", `${a.ref} conciliado con ${a.pnr}; comisión Datafast ${fmt2(fee)}`, c.id);
            return audit(n, "rewards", "write", "accepted", `Comisión proyectada +${fmt(total * COMM)} para ${s.sellers.find(x => x.id === t.seller).n}`, c.id);
        }
        case "TX_APPROVE": {
            const x = s.bankTransactions.find(t => t.id === a.id);
            const t = tripOf(s, x.pnr);
            let n = setTx(s, a.id, y => ({ ...y, status: "auto", conf: 100, settledToday: true }));
            if (t && (isQuote(t.status) || t.status === "lead"))
                n = setTrip(n, t.pnr, y => ({ ...y, status: "deposited", hold: null }));
            const extra = x.flag === "retention" ? `; retención de ${fmt(x.retention)} registrada como crédito tributario` : x.flag === "fee" ? `; gasto bancario ${fmt2(x.fee)} contabilizado` : "";
            return audit(n, "bancos", "write", "confirmed", `Contabilidad aprobó ${x.ref} → ${x.pnr} por ${fmt(x.gross || x.amount)}${extra}`, t && t.clientId);
        }
        case "TX_REJECT": {
            const x = s.bankTransactions.find(t => t.id === a.id);
            const t = x.pnr && tripOf(s, x.pnr);
            const n = setTx(s, a.id, y => ({ ...y, status: "rejected", why: x.flag === "duplicate" ? "Duplicado confirmado: devolución solicitada al banco" : "Rechazado por contabilidad" }));
            return audit(n, "bancos", "write", "confirmed", `Contabilidad rechazó ${x.ref}${x.flag === "duplicate" ? ": devolución por duplicado" : ""}`, t && t.clientId);
        }
        case "TX_SUGGEST": {
            const n = setTx(s, a.id, y => ({ ...y, status: a.pnr ? "sug" : "none", pnr: a.pnr, conf: a.conf, why: a.why, investigated: true }));
            return audit(n, "bancos", "read", a.pnr ? "prepared" : "accepted", a.pnr ? `Investigó ${s.bankTransactions.find(t => t.id === a.id).ref}: coincide con ${a.pnr} (${a.conf}%)` : `Investigó ${s.bankTransactions.find(t => t.id === a.id).ref}: sin coincidencia, comprobante pedido al banco`);
        }
        case "TX_INVOICE": {
            const x = s.bankTransactions.find(t => t.id === a.id);
            return audit(setTx(s, a.id, y => ({ ...y, sriStatus: "facturado" })), "erp-core", "write", "accepted", `Factura electrónica SRI emitida por ${x.ref} (${x.pnr})`);
        }
        case "LEAD_CAPTURE": {
            let n = { ...s, clients: [a.client, ...s.clients], trips: [...s.trips, a.trip] };
            n = audit(n, "kiosco-uio", "write", "accepted", `Lead ${a.client.name} captado: ${a.client.prize} · interés ${DEST[a.trip.destKey].n}`, a.client.id);
            return audit(n, "erp-core", "write", "accepted", `Cliente y viaje ${a.trip.pnr} creados en estado lead; asignado a ${s.sellers.find(x => x.id === a.trip.seller).n}`, a.client.id);
        }
        case "ALERT_RESOLVE": {
            const n = { ...s, floor: s.floor.map(f => f.id === a.id ? { ...f, alert: false, resolved: true, topic: "Exoneración de penalidad aprobada" } : f) };
            return audit(n, "callcenter", "write", "confirmed", `Supervisión intervino la llamada de Paola M.: exoneración de penalidad de ${fmt(a.penalty || 0)} aprobada para ${a.client || "la clienta"}`);
        }
        case "CALL_SAVED": {
            let n = setTrip(s, a.pnr, t => t.lineItems.some(l => l.kind === "extra") ? t : ({ ...t, lineItems: [...t.lineItems, li("extra", "Cena de celebración con torta y fotógrafo", "Royal Caribbean", 95, 140)] }));
            n = audit(n, "callcenter", "write", "accepted", `Ficha ERP guardada en ${a.pnr} con ${a.confirmed || 0} campos confirmados por la asesora; cena de celebración añadida`, "roberto");
            return audit(n, "bancos", "write", "prepared", `Link de pago del 30% de ${a.pnr} preparado para WhatsApp`, "roberto");
        }
        default: return s;
    }
}
const fmt2 = n => "$" + n.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const Store = React.createContext(null);
const useStore = () => useContext(Store);
const VIEWS = [
    { id: "explorar", label: "Explorar y Cotizar", icon: Compass, title: "Explorar y Cotizar" },
    { id: "explorar-3d", label: "Explorar en 3D", icon: Cube, title: "Explorar en 3D" },
    { id: "concierge", label: "Concierge IA", icon: MessageSquare, title: "Concierge IA" },
    { id: "kiosco", label: "Kiosco UIO", icon: Monitor, title: "Kiosco · Aeropuerto UIO" },
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid, title: "Dashboard" },
];
/* ---------- piezas comunes ---------- */
function Dot({ k, size = 7 }) { return (
    <span
        className="inline-block rounded-full shrink-0"
        style={{ width: size, height: size, background: SEM[k] || k }} />
); }
function Status({ k, children }) { return (
    <span
        className="inline-flex items-center gap-1.5 text-xs font-medium ink whitespace-nowrap">
        <Dot k={k} />
        {children}
    </span>
); }
const pct1 = x => x.toFixed(1) + "%", pct0 = x => Math.round(x) + "%";
const reducedMotion = () => { try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
catch (e) {
    return true;
} };
function AN({ v, f = x => String(Math.round(x)), className = "" }) {
    const [d, setD] = useState(v);
    const cur = useRef(v);
    useEffect(() => {
        const from = cur.current, to = v;
        if (from === to)
            return;
        if (reducedMotion() || typeof requestAnimationFrame === "undefined") {
            cur.current = to;
            setD(to);
            return;
        }
        const t0 = performance.now();
        let raf;
        const step = now => { const p = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - p, 3), x = p < 1 ? from + (to - from) * e : to; cur.current = x; setD(x); if (p < 1)
            raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [v]);
    return (
        <span className={"tn " + className}>
            {f(d)}
        </span>
    );
}
/* Split-flap: cada carácter voltea una vez cuando cambia el texto */
function SplitFlap({ text, className = "", style }) {
    const prev = useRef(text), gen = useRef(0);
    if (prev.current !== text) {
        prev.current = text;
        gen.current += 1;
    }
    const g = gen.current;
    return (
        <span className={"sflap " + className} style={style}>
            <span className="sr">
                {text}
            </span>
            {[...String(text)].map((ch, i) => <span
                key={g + "-" + i}
                aria-hidden="true"
                className={g ? "flap" : ""}
                style={g ? { animationDelay: i * 25 + "ms" } : null}>
                {ch === " " ? "\u00A0" : ch}
            </span>)}
        </span>
    );
}
/* Avión que recorre una curva SVG con animateMotion */
const PLANE_D = "M5.5 0 L-0.8 -1.1 L-2.8 -4.6 L-4 -4.6 L-2.6 -1.1 L-4.7 -0.9 L-5.5 -2.3 L-6.1 -2.3 L-5.6 0 L-6.1 2.3 L-5.5 2.3 L-4.7 0.9 L-2.6 1.1 L-4 4.6 L-2.8 4.6 L-0.8 1.1 Z";
function PlaneOnPath({ o, c, p, k, dur = 2600 }) {
    const ref = useRef(null);
    useEffect(() => {
        if (reducedMotion() || typeof requestAnimationFrame === "undefined")
            return;
        const t0 = performance.now();
        let raf;
        const step = now => {
            const t = ((now - t0) % dur) / dur, u = 1 - t;
            const x = u * u * o.x + 2 * u * t * c.x + t * t * p.x, y = u * u * o.y + 2 * u * t * c.y + t * t * p.y;
            const dx = 2 * u * (c.x - o.x) + 2 * t * (p.x - c.x), dy = 2 * u * (c.y - o.y) + 2 * t * (p.y - c.y);
            if (ref.current)
                ref.current.setAttribute("transform", `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${(Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1)}) scale(${k})`);
            raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [o.x, o.y, c.x, c.y, p.x, p.y, k, dur]);
    if (reducedMotion())
        return null;
    return (
        <g
            ref={ref}
            style={{ pointerEvents: "none" }}
            transform={`translate(${o.x},${o.y}) scale(${k})`}>
            <path d={PLANE_D} fill="#14140F" />
        </g>
    );
}
/* Ecualizador de voz: 18 barras */
const WAVE = Array.from({ length: 18 }, (_, i) => ({ d: 520 + ((i * 137) % 380), dl: (i * 73) % 400, h: 0.35 + ((i * 53) % 60) / 100 }));
function Waveform({ active, color }) {
    return (
        <svg
            width="104"
            height="24"
            viewBox="0 0 104 24"
            aria-hidden="true"
            style={{ display: "block" }}>
            {WAVE.map((b, i) => <rect
                key={i}
                className={active ? "wv" : ""}
                x={i * 5.8 + 1}
                y="2"
                width="2.6"
                height="20"
                rx="1.3"
                fill={color}
                style={{ transformBox: "fill-box", transformOrigin: "50% 50%", transform: active ? `scaleY(${b.h})` : "scaleY(0.1)", "--h": b.h, animationDuration: b.d + "ms", animationDelay: -b.dl + "ms", transition: "fill .2s cubic-bezier(.22,1,.36,1), transform .25s cubic-bezier(.22,1,.36,1)" }} />)}
        </svg>
    );
}
/* Código de barras determinista para el pase */
function Barcode({ code, w = 112, h = 40 }) {
    let x = 0, seed = [...code].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const bars = [];
    while (x < w - 2) {
        seed = (seed * 1103515245 + 12345) >>> 0;
        const bw = 1 + (seed >>> 8) % 3, gap = 1 + (seed >>> 12) % 2;
        if (x + bw > w)
            break;
        bars.push([x, bw]);
        x += bw + gap;
    }
    return (
        <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            aria-hidden="true"
            shapeRendering="crispEdges">
            {bars.map(([bx, bw], i) => <rect key={i} x={bx} y="0" width={bw} height={h} fill="#14140F" />)}
        </svg>
    );
}
/* Píldora deslizante para selectores segmentados: se coloca bajo el botón con aria-pressed */
function SegPill() {
    const ref = useRef(null), first = useRef(true);
    const place = () => {
        const el = ref.current, par = el && el.parentElement;
        if (!par)
            return;
        const b = par.querySelector(":scope > button[aria-pressed=true]");
        if (!b) {
            el.classList.remove("on");
            el.style.opacity = "0";
            return;
        }
        if (first.current) {
            el.style.transition = "none";
        }
        el.style.transform = `translateX(${b.offsetLeft}px)`;
        el.style.width = b.offsetWidth + "px";
        el.style.opacity = "1";
        if (first.current) {
            void el.offsetWidth;
            el.style.transition = "";
            first.current = false;
        }
        el.classList.add("on");
        par.classList.add("pilled");
    };
    React.useLayoutEffect(place);
    useEffect(() => { const par = ref.current && ref.current.parentElement; if (!par || typeof ResizeObserver === "undefined")
        return; const ro = new ResizeObserver(() => place()); ro.observe(par); return () => ro.disconnect(); }, []); // eslint-disable-line
    return <span ref={ref} className="segpill" aria-hidden="true" />;
}
/* Día de salida: vista previa móvil que recibe el viajero */
const WX = { CUN: ["29° · soleado", "ok"], MIA: ["27° · mar en calma", "ok"], GPS: ["26° · oleaje moderado en la tarde", "warn"], MAD: ["8° · frío seco, lleva abrigo", "warn"], PUJ: ["28° · chubascos breves", "warn"], ATH: ["14° · despejado", "ok"], FCO: ["13° · nublado", "ok"], NRT: ["9° · despejado", "ok"], DXB: ["26° · soleado", "ok"], MCO: ["22° · despejado", "ok"] };
const hm = (h, d) => { const [a, b] = h.split(":").map(Number); let t = (a * 60 + b + d + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
function TravelDay({ m }) {
    const seed = [...m.pnr].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11), gate = "ABC"[seed % 3] + (1 + seed % 14), cruise = /royal|crucero|cabina/i.test(m.hotel || ""), wx = WX[m.code] || ["Clima estable", "ok"];
    const chk = cruise ? "Cabina " + (9100 + seed % 300) : (m.hotel || "Hotel").split(" ").filter(w => /^[A-ZÁÉÍÓÚ]/.test(w)).slice(0, 2).map(w => w[0]).join("") + "-" + (1000 + seed % 9000);
    const hora = m.hora || "08:20";
    const Row = ({ icon, t, children }) => <div className="px-3 py-2.5 bt">
        <div className="flex items-center gap-1.5 text-xs mut">
            {icon}
            {t}
        </div>
        {children}
    </div>;
    return (
        <div
            className="fi self-start flex flex-wrap items-start gap-5"
            role="group"
            aria-label={`Tu día de viaje · ${m.pnr}`}>
            <div className="phone" aria-hidden="false">
                <div className="pnotch" />
                <div className="tday">
                    <div className="px-3 pt-3 pb-2.5">
                        <div className="text-xs mut">
                            {"Hoy viajas \u00B7 "}
                            {m.mes}
                            {" 2027"}
                        </div>
                        <div className="text-base font-semibold" style={{ letterSpacing: "-0.02em" }}>
                            {"Quito \u2192 "}
                            {m.dest}
                        </div>
                    </div>
                    <Row icon={React.createElement(Plane, { size: 12 })} t={m.air || "Vuelo"}>
                        <div className="flex items-end justify-between mt-1">
                            <div>
                                <div className="text-xs mut">
                                    Puerta
                                </div>
                                <div className="nm text-xl">
                                    {gate}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs mut">
                                    Embarque
                                </div>
                                <div className="nm text-xl">
                                    {hm(hora, -40)}
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs mut">
                                    Sale
                                </div>
                                <div className="nm text-xl">
                                    {hora}
                                </div>
                            </div>
                        </div>
                    </Row>
                    <Row
                        icon={React.createElement(Check, { size: 12 })}
                        t={cruise ? "Check-in del crucero" : "Check-in del hotel"}>
                        <div className="flex items-baseline justify-between mt-1">
                            <span className="nm text-base">
                                {chk}
                            </span>
                            <span className="text-xs mut truncate" style={{ maxWidth: 110 }}>
                                {cruise ? "Muelle desde 11:00" : "Desde 15:00"}
                            </span>
                        </div>
                    </Row>
                    <Row icon={React.createElement(ArrowRight, { size: 12 })} t="Traslado VIP">
                        <div className="text-sm mt-0.5">
                            {"Te recogemos a las "}
                            <span className="nm">
                                {hm(hora, -180)}
                            </span>
                        </div>
                        <div className="text-xs mut">
                            Conductor y placa llegan por WhatsApp
                        </div>
                    </Row>
                    <div className="px-3 py-2.5 bt">
                        <div className="flex items-start gap-2 text-xs">
                            <span className="mt-1">
                                <Dot k={wx[1]} />
                            </span>
                            <div>
                                <div className="font-medium ink">
                                    {wx[0]}
                                </div>
                                <div className="mut">
                                    {"Clima en "}
                                    {m.dest}
                                    {" \u00B7 seguro activo, asistencia 24/7"}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="text-sm" style={{ maxWidth: 240 }}>
                <div className="lbl">
                    Tu día de viaje
                </div>
                <p className="mut mt-1">
                    Así llega a tu celular el día de salida: puerta y horario, tu código de check-in, la hora del traslado y el clima en destino. Se actualiza solo si algo cambia.
                </p>
            </div>
        </div>
    );
}
function BoardingPass({ m }) {
    return (
        <div className="fi bpass" role="group" aria-label={`Comprobante ${m.pnr}`}>
            <div className="bp-main">
                <div className="flex items-center gap-2.5">
                    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
                        <circle
                            className="draw"
                            pathLength="1"
                            cx="13"
                            cy="13"
                            r="11.5"
                            fill="none"
                            stroke={m.mode === "deposit" ? SEM.ok : SEM.warn}
                            strokeWidth="1.75" />
                        <path
                            className="draw d2"
                            pathLength="1"
                            d="M8 13.5l3.3 3.2L18 9.8"
                            fill="none"
                            stroke={m.mode === "deposit" ? SEM.ok : SEM.warn}
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round" />
                    </svg>
                    <div>
                        <div className="text-sm font-semibold">
                            {m.mode === "deposit" ? "Reserva emitida · abono recibido" : "Tarifa bloqueada"}
                        </div>
                        <div className="text-xs mut">
                            {m.mode === "deposit" ? "Confirmada por el asesor" : "Vence el " + m.until}
                        </div>
                    </div>
                </div>
                <div className="flex items-end gap-5 mt-4">
                    <div>
                        <div className="text-xs mut">
                            Origen
                        </div>
                        <div className="nm text-2xl">
                            UIO
                        </div>
                        <div className="text-xs mut">
                            Quito
                        </div>
                    </div>
                    <div className="pb-3 mut">
                        <Plane size={16} />
                    </div>
                    <div>
                        <div className="text-xs mut">
                            Destino
                        </div>
                        <div className="nm text-2xl">
                            {m.code}
                        </div>
                        <div className="text-xs mut">
                            {m.dest}
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
                    <div>
                        <div className="text-xs mut">
                            Pasajero
                        </div>
                        <div className="font-medium truncate">
                            {m.client}
                        </div>
                    </div>
                    <div>
                        <div className="text-xs mut">
                            Salida
                        </div>
                        <div className="font-medium">
                            {m.mes}
                            {" 2027"}
                        </div>
                    </div>
                    <div>
                        <div className="text-xs mut">
                            Viajeros
                        </div>
                        <div className="font-medium tn">
                            {m.pax}
                        </div>
                    </div>
                </div>
            </div>
            <div className="bp-stub">
                <div className="text-xs mut">
                    PNR
                </div>
                <div className="nm text-lg">
                    {m.pnr}
                </div>
                <div className="mt-2">
                    <Barcode code={m.pnr + m.code} />
                </div>
                <div className="text-xs mut mt-2">
                    {m.mode === "deposit" ? "Abono" : "Total"}
                </div>
                <div className="tn font-semibold">
                    {fmt(m.mode === "deposit" ? m.dep : m.tot)}
                </div>
                {m.mode === "deposit" && <div className="text-xs mut">
                    {"Saldo "}
                    <span className="tn">
                        {fmt(m.tot - m.dep)}
                    </span>
                </div>}
            </div>
        </div>
    );
}
function MetricStrip({ items }) {
    return (
        <div className="ms bb" style={{ "--n": items.length }}>
            {items.map((m, i) => <div
                key={i}
                className="sf px-6 py-4 flex flex-col justify-center"
                style={{ minHeight: 88 }}>
                <div
                    className="tn text-2xl font-semibold ink leading-tight"
                    style={{ letterSpacing: "-.02em" }}>
                    {m.n !== undefined ? <AN v={m.n} f={m.f} /> : m.v}
                </div>
                <div className="text-xs mut mt-1">
                    {m.l}
                </div>
            </div>)}
        </div>
    );
}
function ViewHead({ title, lead, today, next }) {
    return (
        <div className="px-6 md:px-8 pt-8 pb-6 bb sf">
            {today && <div className="flex flex-wrap items-center gap-2 text-xs mut mb-3">
                <span>
                    {"Hoy: "}
                    <span className="ink font-medium">
                        {today}
                    </span>
                </span>
                <ArrowRight size={12} />
                <span>
                    {"Con agentes: "}
                    <span className="ink font-medium">
                        {next}
                    </span>
                </span>
            </div>}
            <h1 className="ed text-3xl md:text-4xl ink" style={{ maxWidth: "22ch" }}>
                {title}
            </h1>
            {lead && <p className="mut mt-3 text-base" style={{ maxWidth: "70ch" }}>
                {lead}
            </p>}
        </div>
    );
}
function Section({ title, sub, right, children, pad = true }) {
    return (
        <section className="sf bd rounded-lg overflow-hidden">
            <div className="px-4 py-3 bb flex items-center gap-3 justify-between">
                <div>
                    <h2 className="text-sm font-semibold ink" style={{ letterSpacing: "-.01em" }}>
                        {title}
                    </h2>
                    {sub && <p className="text-xs mut">
                        {sub}
                    </p>}
                </div>
                {right}
            </div>
            <div className={pad ? "p-4" : ""}>
                {children}
            </div>
        </section>
    );
}
function KV({ rows }) {
    return (
        <dl className="dv text-sm">
            {rows.map(([k, v]) => <div key={k} className="grid grid-cols-5 gap-3 py-2">
                <dt className="col-span-2 mut">
                    {k}
                </dt>
                <dd className="col-span-3 ink font-medium">
                    {v}
                </dd>
            </div>)}
        </dl>
    );
}
function Bar({ pct, color = "#14140F" }) { return (
    <div className="w-full sb rounded-sm overflow-hidden" style={{ height: 4 }}>
        <div
            style={{ width: Math.min(100, pct) + "%", height: "100%", background: color, transition: "width .38s cubic-bezier(.22,1,.36,1)" }} />
    </div>
); }
const money = n => Number.isInteger(n) ? fmt(n) : fmt2(n);
const TripStatus = ({ st }) => <Status k={ST[st][1]}>
    {ST[st][0]}
</Status>;
const route = t => "UIO → " + DEST[t.destKey].c;
/* ================= MAPA ================= */
const SYS = [
    { t: "ERP propio", v: "pagos", srv: "erp-core", perm: "write-gated", scope: "Clientes, viajes, facturas SRI", hoy: "Reservas, clientes y proveedores en un solo sistema.", next: "Clientes, viajes y facturas SRI se consultan y actualizan solos; facturar requiere confirmación." },
    { t: "Concierge", v: "concierge", srv: "concierge", perm: "write-gated", scope: "Cotizaciones y cobros", hoy: "Chat en construcción que solo cotiza.", next: "Cotiza, confirma y cobra el 30% en la conversación con aprobación del cliente." },
    { t: "Kiosco UIO", v: "kiosco", srv: "kiosco-uio", perm: "write-gated", scope: "Solo crea leads", hoy: "Stand con premios y personal.", next: "Cada partida crea cliente y viaje en estado lead." },
    { t: "Call center", v: "call-center", srv: "callcenter", perm: "write-gated", scope: "Notas y extras del viaje", hoy: "Asesores con el ERP abierto.", next: "Copiloto que llena el viaje y alerta a supervisión." },
    { t: "Comisiones", v: "comisiones", srv: "rewards", perm: "write-gated", scope: "Acciones sugeridas", hoy: "Tablero de ganancias por vendedor.", next: "Comisión proyectada calculada desde los viajes." },
    { t: "Pagos", v: "pagos", srv: "bancos", perm: "write-gated", scope: "Conciliación con aprobación humana", hoy: "Integración bancaria funcionando.", next: "Conciliación con aprobación humana de los casos dudosos." },
    { t: "Web mvevip.com", v: "web", srv: "web-buscador", perm: "read", scope: "Búsqueda y paridad", hoy: "Página y buscador de vuelos y hoteles.", next: "Portada por cliente y paridad de tarifas." },
];
/* Siluetas simplificadas [lng, lat] */
const LAND = [
    [[-125, 62], [-125, 49], [-124, 40], [-117, 32], [-112, 29], [-110, 23], [-105, 20], [-97, 16], [-92, 14.5], [-88, 13], [-85, 10], [-82, 8], [-79, 7.5], [-77.5, 8], [-79.5, 9.5], [-83.5, 11], [-83.5, 15], [-88, 16], [-88, 18.5], [-87, 21.5], [-90.5, 21.2], [-91, 18.6], [-94.5, 18.2], [-97.5, 21.5], [-97.5, 26], [-94, 29.6], [-89, 30.2], [-84, 30], [-82.6, 27.5], [-81, 25.2], [-80, 26.5], [-81.2, 30.5], [-76.5, 35], [-74, 40.5], [-70, 41.6], [-66, 44.7], [-61, 45.5], [-56, 51.5], [-60, 55], [-64, 60], [-70, 62]],
    [[-85, 21.9], [-82, 23.1], [-77, 22.2], [-74.2, 20.2], [-77.5, 19.9], [-80, 21.8]],
    [[-74.4, 19.8], [-71.5, 19.9], [-68.4, 18.6], [-71, 18], [-74.4, 18.3]],
    [[-77.5, 8], [-75, 10.8], [-72, 12], [-67, 10.6], [-62, 10.6], [-59, 8], [-52, 5], [-50, 0], [-44, -2.5], [-35, -5.5], [-35, -9], [-39, -15], [-41, -22], [-48, -26], [-53, -33.5], [-58, -34.5], [-57, -38.5], [-62, -39], [-65, -42], [-66, -45], [-75.5, -45], [-73.5, -37], [-71.5, -30], [-70.3, -18.5], [-76, -14], [-80.8, -6], [-81, -2], [-80, 0.8], [-79, 1.8], [-78.8, 4], [-77.4, 7]],
    [[-91.6, -0.2], [-90.8, -0.1], [-90.2, -0.5], [-90.6, -1], [-91.4, -1]],
    [[-9.5, 37], [-9, 43], [-1.5, 43.5], [-4.5, 48.5], [2, 51], [5, 53.5], [8.5, 55], [8.5, 57], [10.5, 57.6], [10.5, 54.5], [14, 54], [19, 54.5], [21, 57], [24, 57.5], [24, 59.5], [30, 60.2], [30, 62], [150, 62], [150, 59.5], [142, 59], [135, 54.5], [141, 53], [140, 48], [135, 43], [130, 42.5], [129.5, 35.5], [126.5, 34.5], [126, 37.5], [125, 39.5], [121.5, 39], [122, 37], [119, 35], [122, 31], [122, 29], [120, 26.5], [117, 23.5], [113, 22.3], [110, 21], [108, 21.5], [106, 20], [106.5, 17.5], [109, 15], [109, 11.5], [105, 8.7], [103, 10.5], [100.5, 13.5], [99.5, 10], [100.5, 7], [103.5, 2], [101, 2.8], [98.5, 8], [98, 15], [95, 16], [94, 19], [92, 22], [89, 21.8], [86.5, 20], [80.3, 15.5], [80, 10], [77.5, 8], [76, 10], [73, 17], [72.5, 21], [69, 22.5], [67, 24.8], [61.5, 25.2], [57.5, 25.6], [56.3, 27.2], [52, 27.8], [50.3, 29.8], [48, 30], [48.5, 28], [49.6, 27], [50.8, 25], [51.6, 24.2], [53.5, 24.1], [55.5, 25.5], [56.3, 26.2], [56.4, 24.5], [58.5, 23.6], [59.8, 22.4], [57.8, 19], [55, 17], [52, 16], [48, 14], [45, 12.8], [43.4, 12.7], [42.7, 15.5], [40, 20], [38.5, 23], [35, 28], [34.3, 27.9], [32.6, 29.9], [33.5, 27.3], [35.6, 23.9], [37.2, 21], [38.6, 18], [39.7, 15.5], [43.2, 11.6], [44.5, 10.4], [51, 11.8], [51.2, 10.5], [49, 6], [46, 2], [41.5, -1.8], [39.3, -5], [39.5, -8], [40.5, -11], [40.6, -15.5], [37, -17.5], [35.4, -22], [35.5, -24], [32.8, -26], [32, -29], [30, -31.5], [27, -33.6], [22.5, -34], [20, -34.8], [18.4, -34], [17.8, -31], [15.2, -27], [14.5, -22.5], [11.8, -17.5], [13.5, -11], [12, -5.5], [9.5, -1.5], [9.7, 3.8], [8.5, 4.5], [6, 4.3], [3, 6.3], [-1, 5], [-4.5, 5.2], [-7.5, 4.4], [-11.5, 6.8], [-13.5, 9.5], [-16.8, 12.5], [-17.3, 14.7], [-16.5, 19.5], [-17, 21], [-13, 27.5], [-9.8, 29.8], [-9.5, 32.5], [-6.8, 34], [-5.9, 35.8], [-2, 35.1], [3, 36.8], [10, 37.2], [11, 35.5], [10, 33.8], [15.2, 32.3], [20, 30.8], [20.1, 32.3], [23, 32.6], [29, 30.9], [32, 31.2], [34.2, 31.3], [35.5, 33.8], [36, 36.5], [32.5, 36.1], [29, 36.6], [27, 37.8], [26.2, 39.4], [26, 40.8], [24, 40.7], [23, 39.5], [24, 38.2], [22, 36.5], [21.1, 37.8], [19.5, 40], [19.4, 41.8], [15.5, 44.5], [13.6, 45.7], [12.4, 44.3], [13.9, 42.5], [16, 41.4], [18.5, 40.2], [17, 39], [16.6, 38], [15.7, 38], [15.8, 40], [14.5, 40.6], [12.5, 41.7], [10.5, 42.9], [10, 44], [8, 44], [6.6, 43.1], [3.3, 43.3], [3.2, 42], [0.8, 41], [-0.3, 39.5], [0.2, 38.7], [-2, 36.7], [-5.4, 36.1], [-6.3, 36.8], [-7.5, 37.2], [-8.9, 37]],
    [[5, 62], [5, 58.8], [7, 58], [10.6, 59], [11.5, 58.5], [12.8, 55.5], [14.2, 55.4], [16, 56.2], [16.5, 57.5], [18.5, 59.5], [17.5, 61], [17.3, 62]],
    [[-5.5, 50], [1.5, 51], [1.7, 52.8], [0, 53.5], [-1.5, 55], [-2, 57], [-1.8, 57.7], [-4, 58.6], [-5, 58.6], [-6, 56.5], [-5, 55], [-3, 54], [-4.5, 53.2], [-5, 51.7]],
    [[-10, 51.6], [-6, 52], [-6, 54], [-8, 55.2], [-10, 54]],
    [[44, -25], [47, -25], [50.5, -15.5], [49.3, -12], [44, -16.5]],
    [[130, 31], [131.5, 31.5], [132, 33.8], [135, 33.5], [137, 34.5], [140, 35], [140.8, 35.7], [141, 38], [142, 40], [141.3, 41.5], [140, 40.5], [139.5, 38], [137, 37], [136, 35.7], [132.5, 35.5], [131, 34.3], [130, 33.5]],
    [[140, 42], [141.5, 45.5], [145.5, 43.3], [143, 42]],
    [[95, 5.5], [98, 4], [104, -1.5], [106, -6], [104, -5.8], [100, -1], [96, 3]],
    [[105.5, -6], [111, -6.6], [114.5, -7.7], [114.5, -8.7], [110, -8.2], [106, -7.4]],
    [[114.7, -8.15], [115.7, -8.45], [115.25, -8.85], [114.55, -8.5]],
    [[109, 1.5], [111, -3], [116, -4], [119, 1], [117, 7], [115, 5], [111, 2]],
    [[113.5, -22], [114, -26], [115, -34], [118, -35], [123, -34], [129, -31.5], [135, -34.5], [138, -35], [140, -38], [146, -39], [150, -37.5], [150, -22], [146, -19], [145, -15], [142.5, -10.7], [141.5, -13], [141, -17], [136, -12], [132, -11.3], [129, -15], [125, -14.5], [122, -18], [117, -20.5]],
];
const MW = 1100, MH = 430, MX = lng => (lng + 125) / 275 * MW, MY = lat => (62 - lat) / 107 * MH;
const LAND_D = LAND.map(p => "M" + p.map(([a, b]) => MX(a).toFixed(1) + "," + MY(b).toFixed(1)).join("L") + "Z").join("");
const easeOut = t => 1 - Math.pow(1 - t, 3);
const REGION = { americas: [-100, -60, -6, 32], mundo: [-125, 150, -45, 62] };
function regionBox(scope, trips, cw, ch) {
    let r = REGION[scope];
    if (scope === "ajustar") {
        const pts = [UIO, ...trips.map(t => DEST[t.destKey])];
        const lo = pts.map(p => p.lng), la = pts.map(p => p.lat);
        r = [Math.min(...lo) - 9, Math.max(...lo) + 9, Math.min(...la) - 11, Math.max(...la) + 9];
        if (r[1] - r[0] < 36) {
            const c = (r[0] + r[1]) / 2;
            r = [c - 18, c + 18, r[2], r[3]];
        }
    }
    let x = MX(r[0]), w = MX(r[1]) - x, y = MY(r[3]), h = MY(r[2]) - y;
    const A = cw / ch;
    if (w / h < A) {
        const nw = h * A;
        x -= (nw - w) / 2;
        w = nw;
    }
    else {
        const nh = w / A;
        y -= (nh - h) / 2;
        h = nh;
    }
    if (scope === "ajustar") {
        x -= w * 0.06;
        y -= h * 0.06;
        w *= 1.12;
        h *= 1.12;
    }
    return [x, y, w, h];
}
function TripMap({ trips, num, hover, setHover, onPick, scope }) {
    const wrapRef = useRef(null);
    const [size, setSize] = useState({ cw: 640, ch: 600 });
    useEffect(() => { const el = wrapRef.current; if (!el || typeof ResizeObserver === "undefined")
        return; const ro = new ResizeObserver(([e]) => { const r = e.contentRect; if (r.width > 10 && r.height > 10)
        setSize({ cw: r.width, ch: r.height }); }); ro.observe(el); return () => ro.disconnect(); }, []);
    const key = scope === "ajustar" ? trips.map(t => t.destKey).sort().join() : "";
    const target = regionBox(scope, trips, size.cw, size.ch);
    const [box, setBox] = useState(target);
    const boxRef = useRef(box);
    useEffect(() => {
        const from = boxRef.current, to = regionBox(scope, trips, size.cw, size.ch), t0 = performance.now();
        let raf;
        const step = now => { const p = Math.min(1, (now - t0) / 400), e = easeOut(p), b = from.map((v, i) => v + (to[i] - v) * e); boxRef.current = b; setBox(b); if (p < 1)
            raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [scope, size.cw, size.ch, key]); // eslint-disable-line
    const k = box[2] / size.cw, o = { x: MX(UIO.lng), y: MY(UIO.lat) };
    const deg = box[2] / MW * 275, ps = Math.max(0.62, Math.min(1, 70 / deg)), pr = 9 * ps;
    const byDest = {};
    trips.forEach(t => { (byDest[t.destKey] = byDest[t.destKey] || []).push(t.pnr); });
    const pos = t => { const d = DEST[t.destKey], arr = byDest[t.destKey], j = arr.indexOf(t.pnr), sep = pr * 2.5 * k; return { x: MX(d.lng) - j * sep * 0.8, y: MY(d.lat) + j * sep * 0.6 }; };
    return (
        <div ref={wrapRef} className="absolute inset-0">
            <svg
                viewBox={box.map(v => v.toFixed(2)).join(" ")}
                width="100%"
                height="100%"
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-label="Mapa de rutas desde Quito"
                style={{ display: "block", background: "#F8F8F4" }}>
                <rect x={-MW} y={-MH} width={MW * 3} height={MH * 3} fill="#F8F8F4" />
                {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map(g => <line
                    key={"x" + g}
                    x1={MX(g)}
                    y1={-MH}
                    x2={MX(g)}
                    y2={MH * 2}
                    stroke="#EDEDE6"
                    strokeWidth={k} />)}
                {[-60, -30, 0, 30, 60].map(g => <line
                    key={"y" + g}
                    x1={-MW}
                    y1={MY(g)}
                    x2={MW * 2}
                    y2={MY(g)}
                    stroke={g === 0 ? "#D2D2C8" : "#EDEDE6"}
                    strokeWidth={k}
                    strokeDasharray={g === 0 ? `${4 * k} ${5 * k}` : null} />)}
                <path
                    d={LAND_D}
                    fill="#EFEFE8"
                    stroke="#D2D2C8"
                    strokeWidth={k}
                    strokeLinejoin="round" />
                {trips.map(t => {
                    const p = pos(t), dist = Math.hypot(p.x - o.x, p.y - o.y), cx = (o.x + p.x) / 2, cy = (o.y + p.y) / 2 - Math.min(150, dist * 0.32 + 8);
                    const lead = t.status === "lead", col = lead ? "#6E6E64" : SEM[ST[t.status][1]], on = hover === t.pnr, dim = hover && !on;
                    return (
                        <path
                            key={"a" + t.pnr}
                            className={lead ? "arc-fade" : "arc-draw"}
                            pathLength="1"
                            d={`M${o.x},${o.y} Q${cx},${cy} ${p.x},${p.y}`}
                            fill="none"
                            stroke={col}
                            strokeWidth={(on ? 3.2 : 2) * k}
                            strokeLinecap="round"
                            strokeDasharray={lead ? "0.012 0.012" : "1"}
                            style={{ opacity: dim ? 0.15 : 1, transition: "opacity .3s ease-out, stroke-width .3s ease-out" }} />
                    );
                })}
                {trips.filter(t => t.pnr === hover).map(t => {
                    const p = pos(t), dist = Math.hypot(p.x - o.x, p.y - o.y), cx = (o.x + p.x) / 2, cy = (o.y + p.y) / 2 - Math.min(150, dist * 0.32 + 8);
                    const d = `M${o.x},${o.y} Q${cx},${cy} ${p.x},${p.y}`;
                    return (
                        <g key={"flow" + t.pnr}>
                            <path
                                className="flow"
                                pathLength="1"
                                d={d}
                                fill="none"
                                stroke="#FFFFFF"
                                strokeOpacity="0.95"
                                strokeWidth={1.1 * k}
                                strokeLinecap="round"
                                strokeDasharray="0.012 0.038"
                                style={{ pointerEvents: "none" }} />
                            <PlaneOnPath o={o} c={{ x: cx, y: cy }} p={p} k={k} />
                        </g>
                    );
                })}
                <circle cx={o.x} cy={o.y} r={7 * k} fill="#14140F" />
                <circle cx={o.x} cy={o.y} r={12 * k} fill="none" stroke="#14140F" strokeWidth={k} />
                <text
                    x={o.x + 15 * k}
                    y={o.y + 20 * k}
                    fontSize={13 * k}
                    fontWeight="600"
                    fill="#14140F"
                    fontFamily="JetBrains Mono, monospace"
                    paintOrder="stroke"
                    stroke="#F8F8F4"
                    strokeWidth={3 * k}>
                    UIO · Quito
                </text>
                {trips.map(t => {
                    const p = pos(t), lead = t.status === "lead", col = lead ? "#6E6E64" : SEM[ST[t.status][1]], on = hover === t.pnr, dim = hover && !on, r = (on ? pr * 1.22 : pr) * k;
                    return (
                        <g
                            key={"p" + t.pnr}
                            className="cursor-pointer"
                            style={{ opacity: dim ? 0.3 : 1, transition: "opacity .3s ease-out" }}
                            onMouseEnter={() => setHover(t.pnr, "map")}
                            onMouseLeave={() => setHover(null)}
                            onClick={() => onPick(t.pnr)}
                            role="button"
                            tabIndex={0}
                            aria-label={`${t.pnr} ${route(t)}`}
                            onKeyDown={e => { if (e.key === "Enter")
                                    onPick(t.pnr); }}>
                            <circle
                                cx={p.x}
                                cy={p.y}
                                r={r}
                                fill={on ? col : "#FFFFFF"}
                                stroke={col}
                                strokeWidth={2 * k}
                                style={{ transition: "r .3s ease-out, fill .3s ease-out" }} />
                            <text
                                x={p.x}
                                y={p.y + 3.8 * ps * k}
                                fontSize={11 * ps * k}
                                fontWeight="700"
                                textAnchor="middle"
                                fill={on && col !== SEM.warn ? "#FFFFFF" : "#14140F"}
                                fontFamily="Plus Jakarta Sans, sans-serif">
                                {num[t.pnr]}
                            </text>
                            {(!byDest[t.destKey] || byDest[t.destKey][0] === t.pnr) && <text
                                x={MX(DEST[t.destKey].lng)}
                                y={p.y - (pr + 6) * k}
                                fontSize={Math.max(9.5, 12 * ps) * k}
                                fontWeight="600"
                                textAnchor="middle"
                                fill="#14140F"
                                fontFamily="JetBrains Mono, monospace"
                                paintOrder="stroke"
                                stroke="#F8F8F4"
                                strokeWidth={3 * k}>
                                {DEST[t.destKey].c}
                            </text>}
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}
function TripDrawer({ pnr, onClose }) {
    const { state: s, go, setFocus, dispatch } = useStore();
    const [shown, setShown] = useState(null);
    const [host, setHost] = useState(null);
    useEffect(() => { setHost(document.getElementById("mv-portal")); }, []);
    useEffect(() => { if (pnr)
        setShown(pnr); }, [pnr]);
    useEffect(() => { if (!pnr)
        return; const k = e => { if (e.key === "Escape")
        onClose(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [pnr, onClose]);
    const sp = pnr || shown, t = sp && tripOf(s, sp), c = t && clientOf(s, t.clientId);
    const tot = t ? tTotal(t) : 0, paid = t ? paidOf(s, t.pnr) : 0, txs = t ? s.bankTransactions.filter(x => x.pnr === t.pnr) : [];
    const el = (<div
        role="dialog"
        aria-modal="false"
        aria-label={t ? "Expediente " + t.pnr : "Expediente"}
        aria-hidden={!pnr}
        className="fixed z-40 flex flex-col"
        style={{ top: 48, right: 0, bottom: 0, width: "min(500px, 100vw)", background: "#FFFFFF", borderLeft: "1px solid #D2D2C8", boxShadow: pnr ? "-16px 0 40px -24px rgba(20,20,15,.35)" : "none", transform: pnr ? "translateX(0)" : "translateX(100%)", transition: "transform .28s cubic-bezier(.22,1,.36,1), box-shadow .28s cubic-bezier(.22,1,.36,1)", visibility: pnr ? "visible" : "hidden" }}>
        {t && <React.Fragment>
            <div className="px-5 py-4 bb flex items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <SplitFlap text={t.pnr} className="nm text-sm" />
                        <SplitFlap text={route(t)} className="nm text-sm mut" />
                    </div>
                    <div className="ed text-xl mt-1">
                        {c.name}
                    </div>
                    <div className="text-xs mut">
                        {DEST[t.destKey].n}
                        {" \u00B7 "}
                        {c.city}
                    </div>
                </div>
                <button
                    onClick={onClose}
                    aria-label="Cerrar expediente"
                    className="mut hv rounded-md p-1.5">
                    <X size={16} />
                </button>
            </div>
            <div className="flex-1 overflow-y-auto scr">
                <div className="ms bb" style={{ "--n": 3 }}>
                    {[["Estado", <TripStatus st={t.status} />], ["Salida", t.departs ? <span className="tn">
                        {dShort(t.departs)}
                    </span> : "Por definir"], ["Viajeros", <span className="tn">
                        {t.pax}
                    </span>]].map(([l, v]) => <div key={l} className="sf px-4 py-3">
                        <div className="text-xs mut">
                            {l}
                        </div>
                        <div className="text-sm font-medium mt-0.5">
                            {v}
                        </div>
                    </div>)}
                </div>
                <div className="px-5 py-4 bb">
                    <div className="flex items-center justify-between pr-2">
                        <span className="lbl">
                            Estado de cobro
                        </span>
                        <span className="text-xs mut">
                            <span className="tn">
                                {tot ? Math.round(paid / tot * 100) : 0}
                                %
                            </span>
                            {" pagado"}
                        </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                        {[["Venta", tot], ["Pagado", paid], ["Saldo", Math.max(0, tot - paid)]].map(([l, v]) => <div key={l}>
                            <div className="text-xs mut">
                                {l}
                            </div>
                            <div className="text-lg font-semibold">
                                <AN v={v} f={fmt} />
                            </div>
                        </div>)}
                    </div>
                    <div className="mt-2">
                        <Bar pct={tot ? paid / tot * 100 : 0} color={SEM.ok} />
                    </div>
                    {txs.length > 0 && <ul className="mt-3 dv bd rounded-md text-xs">
                        {txs.map(x => <li key={x.id} className="px-3 py-2 flex items-center justify-between gap-2">
                            <span className="nm">
                                {x.ref}
                            </span>
                            <span className="tn">
                                {money(x.gross || x.amount)}
                            </span>
                            <span className="flex items-center gap-2">
                                <Status k={x.status === "auto" ? "ok" : x.status === "sug" ? "warn" : "bad"}>
                                    {x.status === "auto" ? "Conciliado" : x.status === "sug" ? "Por aprobar" : x.status === "rejected" ? "Rechazado" : "Sin identificar"}
                                </Status>
                                <Status k={x.sriStatus === "facturado" ? "ok" : "off"}>
                                    {"SRI "}
                                    {x.sriStatus}
                                </Status>
                            </span>
                        </li>)}
                    </ul>}
                </div>
                <div className="px-5 py-4">
                    <div className="lbl mb-2">
                        Partidas del viaje
                    </div>
                    {t.lineItems.length ? <div className="bd rounded-md overflow-x-auto scr">
                        <table className="tbl" style={{ fontSize: 12.5 }}>
                            <thead>
                                <tr>
                                    <th>
                                        Proveedor
                                    </th>
                                    <th className="r">
                                        Costo neto
                                    </th>
                                    <th className="r">
                                        Venta
                                    </th>
                                    <th className="r">
                                        Margen
                                    </th>
                                    <th>
                                        Paridad
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="stg">
                                {t.lineItems.map((l, li2) => <tr key={l.id} style={{ "--i": li2 }}>
                                    <td style={{ padding: "8px 10px", minWidth: 150 }}>
                                        <div className="font-medium">
                                            {l.supplier}
                                        </div>
                                        <div className="text-xs mut">
                                            {l.desc}
                                        </div>
                                    </td>
                                    <td className="r tn" style={{ padding: "8px 10px" }}>
                                        {fmt(l.netCost)}
                                    </td>
                                    <td className="r tn" style={{ padding: "8px 10px" }}>
                                        {fmt(l.sellPrice)}
                                    </td>
                                    <td className="r tn" style={{ padding: "8px 10px" }}>
                                        {l.marginPct}
                                        %
                                    </td>
                                    <td style={{ padding: "8px 10px" }}>
                                        <span title={PARITY[l.rateParity][0]} className="inline-flex">
                                            <Status k={PARITY[l.rateParity][1]}>
                                                {l.rateParity === "parity" ? "Igual" : l.rateParity === "undercut" ? "Menor" : "Mayor"}
                                            </Status>
                                        </span>
                                    </td>
                                </tr>)}
                                <tr className="sb">
                                    <td className="font-semibold" style={{ padding: "8px 10px" }}>
                                        Total
                                    </td>
                                    <td className="r tn" style={{ padding: "8px 10px" }}>
                                        {fmt(tNet(t))}
                                    </td>
                                    <td className="r tn font-semibold" style={{ padding: "8px 10px" }}>
                                        {fmt(tot)}
                                    </td>
                                    <td className="r tn font-semibold" style={{ padding: "8px 10px" }}>
                                        {(tMargin(t) / tot * 100).toFixed(1)}
                                        %
                                    </td>
                                    <td />
                                </tr>
                            </tbody>
                        </table>
                    </div>
                        : <p className="text-sm mut">
                        {"Sin cotizar todav\u00EDa. Inter\u00E9s: "}
                        {DEST[t.destKey].n}
                        {c.prize ? " · premio del kiosco: " + c.prize : ""}
                        .
                    </p>}
                </div>
            </div>
            <div className="bt px-5 py-3 flex gap-2 sb">
                <button
                    className="b1"
                    onClick={() => { setFocus(c.id); onClose(); go("concierge"); }}>
                    <MessageSquare size={14} />
                    Ir a Concierge
                </button>
                <button
                    className="b2"
                    onClick={() => { dispatch({ type: "UI", ui: { payPnr: t.pnr } }); onClose(); go("pagos"); }}>
                    <Landmark size={14} />
                    Ir a Pagos
                </button>
            </div>
        </React.Fragment>}
    </div>);
    return host ? createPortal(el, host) : null;
}
function Topology() {
    const { state: s, go } = useStore();
    const recentSet = new Set(s.auditLog.slice(0, 8).map(x => x.agent));
    const stat = srv => { const a = s.auditLog.filter(x => x.agent === srv); return { r: a.filter(x => x.type === "read").length, w: a.filter(x => x.type === "write").length, p: a.filter(x => x.hitl === "prepared").length, last: a[0] ? a[0].ts : "—", recent: recentSet.has(srv) }; };
    return (
        <div className="flex flex-col gap-6">
            <div className="sf bd rounded-lg overflow-hidden">
                <div
                    className="px-4 py-3 bb flex flex-wrap items-center justify-between gap-3">
                    <h2 className="ed text-base">
                        Agentes conectados al ERP
                    </h2>
                    <div className="flex flex-wrap gap-4 text-xs mut">
                        <span className="inline-flex items-center gap-1.5">
                            <span style={{ width: 18, borderTop: "2px solid #14140F" }} />
                            Con aprobación del equipo
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span style={{ width: 18, borderTop: "2px dashed #6E6E64" }} />
                            Solo consulta
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Dot k="ok" size={6} />
                            <Dot k="act" size={6} />
                            Actividad reciente
                        </span>
                    </div>
                </div>
                <div className="overflow-x-auto scr">
                    <div className="p-5" style={{ minWidth: 980 }}>
                        <div
                            className="grid gap-3"
                            style={{ gridTemplateColumns: "repeat(7,minmax(0,1fr))" }}>
                            {SYS.map(x => {
                                const st = stat(x.srv), w = x.perm !== "read";
                                return (
                                    <div key={x.srv} className="flex flex-col items-stretch">
                                        <button
                                            onClick={() => go(x.v)}
                                            className="flex-1 bd rounded-md px-3 py-3 text-left hv sf">
                                            <div className="flex items-center justify-between gap-1">
                                                <span className="text-xs mut">
                                                    {w ? "Con aprobación" : "Solo consulta"}
                                                </span>
                                                {w ? <Lock size={13} className="mut" /> : <Search size={13} className="mut" />}
                                            </div>
                                            <div className="text-sm font-semibold mt-1">
                                                {x.t}
                                            </div>
                                            <div className="text-xs mut">
                                                {x.scope}
                                            </div>
                                            <div className="flex flex-col mt-2 text-xs">
                                                <span>
                                                    <span className="tn font-semibold">
                                                        {st.r}
                                                    </span>
                                                    {" "}
                                                    <span className="mut">
                                                        {st.r === 1 ? "consulta" : "consultas"}
                                                    </span>
                                                </span>
                                                <span>
                                                    <span className="tn font-semibold">
                                                        {st.w}
                                                    </span>
                                                    {" "}
                                                    <span className="mut">
                                                        {st.w === 1 ? "acción" : "acciones"}
                                                    </span>
                                                </span>
                                            </div>
                                            {st.p > 0 && <div className="mt-1">
                                                <Status k="warn">
                                                    <span className="tn">
                                                        {st.p}
                                                    </span>
                                                    {" preparadas"}
                                                </Status>
                                            </div>}
                                        </button>
                                        <svg
                                            className="mx-auto"
                                            width="12"
                                            height="34"
                                            viewBox="0 0 12 34"
                                            aria-hidden="true"
                                            style={{ display: "block", overflow: "visible" }}>
                                            <line
                                                x1="6"
                                                y1="0"
                                                x2="6"
                                                y2="34"
                                                stroke={w ? "#14140F" : "#6E6E64"}
                                                strokeWidth="2"
                                                strokeDasharray={w ? null : "4 3"} />
                                            {st.recent && !reducedMotion() && <circle r="1.75" fill={w ? SEM.ok : SEM.act}>
                                                <animateMotion path="M6,0 L6,34" dur="1.6s" repeatCount="indefinite" />
                                            </circle>}
                                        </svg>
                                    </div>
                                );
                            })}
                        </div>
                        <div
                            className="inkbg rounded-md px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-sm font-semibold">
                                ERP Marketing VIP
                            </span>
                            <span className="text-xs" style={{ opacity: .75 }}>
                                <span className="tn">
                                    {s.clients.length}
                                </span>
                                {" clientes \u00B7 "}
                                <span className="tn">
                                    {s.trips.length}
                                </span>
                                {" viajes \u00B7 "}
                                <span className="tn">
                                    {s.bankTransactions.length}
                                </span>
                                {" movimientos \u00B7 "}
                                <span className="tn">
                                    {s.auditLog.length}
                                </span>
                                {" acciones registradas"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
            <div className="sf bd rounded-lg overflow-x-auto scr">
                <table className="tbl" style={{ minWidth: 860 }}>
                    <thead>
                        <tr>
                            <th>
                                Sistema
                            </th>
                            <th>
                                Hoy
                            </th>
                            <th>
                                Con agentes
                            </th>
                            <th>
                                Permiso
                            </th>
                            <th className="r">
                                Acciones
                            </th>
                            <th className="r">
                                Última
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {SYS.map(x => { const st = stat(x.srv); return (
                            <tr key={x.t} className="hv cursor-pointer" onClick={() => go(x.v)}>
                                <td className="font-semibold whitespace-nowrap">
                                    {x.t}
                                    <div className="text-xs mut font-normal">
                                        {"Agente: "}
                                        {agentName(x.srv)}
                                    </div>
                                </td>
                                <td className="mut">
                                    {x.hoy}
                                </td>
                                <td>
                                    {x.next}
                                </td>
                                <td className="whitespace-nowrap">
                                    <Status k={x.perm === "read" ? "off" : "act"}>
                                        {x.perm === "read" ? "Solo consulta" : "Con aprobación del equipo"}
                                    </Status>
                                </td>
                                <td className="r tn">
                                    {st.r + st.w}
                                </td>
                                <td className="r nm text-xs">
                                    {st.last}
                                </td>
                            </tr>
                        ); })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
const FILTERS = [["all", "Todos"], ["quoted", "Cotizado"], ["deposited", "Abonado"], ["ticketed", "Emitido"]];
function MapaView({ active: shown = true }) {
    const { state: s } = useStore();
    const mode = "rutas";
    const [flt, setFlt] = useState("all");
    const [scope, setScope] = useState("ajustar");
    const [hover, setHoverS] = useState(null);
    const [open, setOpen] = useState(null);
    const rowRefs = useRef({});
    const setHover = useCallback((pnr, from) => { setHoverS(pnr); if (pnr && from === "map" && rowRefs.current[pnr])
        rowRefs.current[pnr].scrollIntoView({ block: "nearest", behavior: "smooth" }); }, []);
    const close = useCallback(() => setOpen(null), []);
    const trips = [...s.trips].filter(t => flt === "all" || t.status === flt || (flt === "quoted" && t.status === "held")).sort((a, b) => ORDER.indexOf(b.status) - ORDER.indexOf(a.status) || a.pnr.localeCompare(b.pnr));
    const num = {};
    trips.forEach((t, i) => { num[t.pnr] = i + 1; });
    const active = s.trips.filter(t => t.status !== "lead"), sell = sum(active, tTotal), marg = sum(active, tMargin), tx = s.bankTransactions;
    const pick = pnr => { setOpen(pnr); setHoverS(pnr); };
    return (
        <div>
            <div
                className="px-6 md:px-8 pt-8 pb-6 bb sf flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="ed text-3xl md:text-4xl" style={{ maxWidth: "22ch" }}>
                        Toda la operación sobre los mismos viajes
                    </h1>
                    <p className="mut mt-3 text-base" style={{ maxWidth: "64ch" }}>
                        Lista y mapa leen el mismo estado. Pasa el cursor por una fila o un pin para relacionarlos; un clic abre el expediente del viaje.
                    </p>
                </div>
            </div>
            <MetricStrip
                items={[{ n: active.length, l: "Viajes en cartera" }, { n: sell, f: fmt, l: "Valor de venta en cartera" }, { n: marg / sell * 100, f: pct1, l: "Margen promedio" }, { n: tx.filter(t => t.status === "auto").length / tx.length * 100, f: pct0, l: "Movimientos conciliados" }, { n: s.trips.filter(t => t.status === "lead").length, l: "Leads abiertos" }]} />
            {mode === "rutas" ? (<div className="p-6 md:p-8">
                <div className="split sf bd rounded-lg overflow-hidden">
                    <div className="flex flex-col min-h-0 split-l">
                        <div className="px-4 py-3 bb flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold">
                                {"Viajes "}
                                <span className="tn mut font-normal">
                                    {trips.length}
                                </span>
                            </span>
                            <div className="seg" role="group" aria-label="Filtrar por estado">
                                <SegPill />
                                {FILTERS.map(([k, l]) => <button key={k} aria-pressed={flt === k} onClick={() => setFlt(k)}>
                                    {l}
                                </button>)}
                            </div>
                        </div>
                        <ul
                            className="stg flex-1 overflow-y-auto scr dv"
                            onMouseLeave={() => setHoverS(null)}>
                            {trips.length === 0 && <li className="px-4 py-6 text-sm mut">
                                Sin viajes en este estado.
                            </li>}
                            {trips.map((t, ix) => {
                                const c = clientOf(s, t.clientId), tot = tTotal(t), on = hover === t.pnr || open === t.pnr;
                                return (
                                    <li
                                        key={t.pnr}
                                        data-i={ix}
                                        ref={el => { rowRefs.current[t.pnr] = el; }}
                                        onMouseEnter={() => setHover(t.pnr, "list")}
                                        onClick={() => pick(t.pnr)}
                                        onKeyDown={e => { if (e.key === "Enter")
                                                pick(t.pnr); }}
                                        tabIndex={0}
                                        className={"px-4 py-3 cursor-pointer grid items-center gap-x-3 " + (on ? "sb" : "")}
                                        style={{ "--i": ix, gridTemplateColumns: "22px minmax(0,1fr) auto", transition: "background-color .2s cubic-bezier(.22,1,.36,1), box-shadow .2s cubic-bezier(.22,1,.36,1)", boxShadow: on ? "inset 2px 0 0 #14140F" : "none" }}>
                                        <span
                                            className="flex items-center justify-center rounded-full text-xs font-bold tn"
                                            style={{ width: 22, height: 22, border: "1px solid #D2D2C8", background: on ? "#14140F" : "#FFFFFF", color: on ? "#FAFAF5" : "#14140F" }}>
                                            {num[t.pnr]}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="flex items-baseline gap-2">
                                                <span className="nm text-sm">
                                                    {t.pnr}
                                                </span>
                                                <span className="nm text-xs mut">
                                                    {route(t)}
                                                </span>
                                            </div>
                                            <div className="text-sm truncate">
                                                {c.name}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <span
                                                className="rounded-full px-2 py-0.5 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                                                style={{ border: "1px solid #D2D2C8", background: "#FFFFFF" }}>
                                                <Dot k={ST[t.status][1]} size={6} />
                                                {ST[t.status][0]}
                                            </span>
                                            <span className="tn text-xs mut">
                                                {tot ? (tMargin(t) / tot * 100).toFixed(1) + "% margen" : "sin cotizar"}
                                            </span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                    <div className="relative split-r bl" style={{ minHeight: 360 }}>
                        <TripMap
                            trips={trips}
                            num={num}
                            hover={hover || open}
                            setHover={setHover}
                            onPick={pick}
                            scope={scope} />
                        <div className="absolute flex gap-2" style={{ top: 12, right: 12 }}>
                            <div className="seg" role="group" aria-label="Encuadre">
                                <SegPill />
                                {[["ajustar", "Ajustar"], ["americas", "Américas"], ["mundo", "Mundo"]].map(([k, l]) => <button key={k} aria-pressed={scope === k} onClick={() => setScope(k)}>
                                    {l}
                                </button>)}
                            </div>
                        </div>
                        <div
                            className="absolute flex flex-wrap gap-3 px-3 py-2 rounded-md"
                            style={{ left: 12, bottom: 12, background: "rgba(255,255,255,.92)", border: "1px solid #D2D2C8" }}>
                            {ORDER.map(k => <Status key={k} k={ST[k][1]}>
                                {ST[k][0]}
                            </Status>)}
                        </div>
                    </div>
                </div>
            </div>) : null}
            <TripDrawer pnr={shown ? open : null} onClose={close} />
        </div>
    );
}
/* ================= CONCIERGE ================= */
const PAR_LBL = { parity: ["Paridad", "ok"], undercut: ["Mejor tarifa", "act"], higher: ["Sobre mercado", "warn"] };
const ParBadge = ({ p }) => <span
    className="inline-flex items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap"
    style={{ border: "1px solid #D2D2C8", background: "#FFFFFF", lineHeight: "20px" }}>
    <Dot k={PAR_LBL[p][1]} size={6} />
    {PAR_LBL[p][0]}
</span>;
const SLASH = [
    { cmd: "/bloquear-tarifa", d: "Prepara el bloqueo de tarifa 24 h de la cotización abierta" },
    { cmd: "/enviar-propuesta", d: "Envía la propuesta por WhatsApp (sin costos internos)" },
    { cmd: "/pedir-deposito", d: "Prepara el cobro del 30% con enlace de pago seguro" },
];
const MIN_MARGIN = 10;
const HOLD_H = 24;
const tokFor = pnr => "tok_" + [...(pnr + "mvip")].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 1e9, 7).toString(36) + "x9q";
const expiry = () => { const d = new Date(Date.now() + HOLD_H * 3600e3); return d.getDate() + " " + MESES[d.getMonth()].slice(0, 3) + " · " + pad(d.getHours()) + ":" + pad(d.getMinutes()); };
function ConciergeView({ aiOn }) {
    const { state: s, dispatch, toast, setFocus } = useStore();
    const c = clientOf(s, s.ui.focus) || s.clients[0];
    const leadTrip = s.trips.find(t => t.clientId === c.id && t.status === "lead");
    const [msgs, setMsgs] = useState([]);
    const [cur, setCur] = useState(null);
    const [sel, setSelRaw] = useState({ f: 2, h: 1 });
    const [pnr, setPnr] = useState(null);
    const [busy, setBusy] = useState(false);
    const [input, setInput] = useState("");
    const [chips, setChips] = useState([]);
    const [rk, setRk] = useState(0);
    const [aud, setAud] = useState("cliente");
    const seedRef = useRef(null);
    const [extras, setExtras] = useState([]);
    const [hitl, setHitl] = useState({ step: 0, mode: "deposit", done: null });
    const [mi, setMi] = useState(0);
    const scRef = useRef(null);
    const inRef = useRef(null);
    const add = m => setMsgs(x => [...x, { id: uid(), ...m }]);
    const setSel = f => { setSelRaw(f); setHitl(h => h.step > 0 && !h.done ? { ...h, step: 0, reset: true } : h); };
    useEffect(() => { if (scRef.current)
        scRef.current.scrollTop = scRef.current.scrollHeight; }, [msgs, busy, hitl.step]);
    useEffect(() => {
        const first = c.name.split(" ")[0], lt = s.trips.find(t => t.clientId === c.id && t.status === "lead");
        setCur(null);
        setPnr(null);
        setSelRaw({ f: 2, h: 1 });
        setHitl({ step: 0, mode: "deposit", done: null });
        setExtras([]);
        const sd = s.ui.seed;
        if (sd && sd.clientId === c.id && seedRef.current !== sd.id) {
            seedRef.current = sd.id;
            const r = searchTrip({ dest: sd.destKey, mes: sd.mes, ad: sd.ad, ni: sd.ni, noches: sd.noches }), s0 = { f: sd.f, h: sd.h };
            setCur(r);
            setSelRaw(s0);
            setPnr(sd.pnr);
            setExtras(sd.extras || []);
            setMsgs([{ id: uid(), k: "sys", text: `Viene de ${sd.via === "3d" ? "Explorar en 3D" : "Explorar y Cotizar"}: ${r.d.n} · ${r.mes} · ${r.ad + r.ni} viajeros` }, { id: uid(), k: "a", text: `Hola${c.kind === "web" ? "" : " " + first}, te preparé ${r.d.n} en ${r.mes.toLowerCase()} con ${r.hotels[s0.h].n}. Puedes cambiar el vuelo o el hotel aquí mismo y reservar con el 30%.` }, { id: uid(), k: "opts", trip: r, pnr: sd.pnr }]);
            setChips(["¿Qué incluyen los traslados?", "Quiero reservar"]);
            return;
        }
        if (lt) {
            const d = DEST[lt.destKey];
            setMsgs([{ id: uid(), k: "a", text: `Hola ${first}, soy el concierge de Marketing VIP. Ganaste ${c.prize} en el aeropuerto y te interesa ${d.n}. ¿Para qué mes y cuántos viajan?` }]);
            setChips([`${d.n} en marzo, 2 adultos`, `${d.n} en julio, 2 adultos y 2 niños`]);
        }
        else if (c.kind === "corporativo") {
            setMsgs([{ id: uid(), k: "a", text: `Hola, equipo de ${c.name}. ¿Preparamos el próximo incentivo?` }]);
            setChips(["Incentivo en Cancún en mayo, 10 adultos, 4 noches", "Algo de cultura en Europa en septiembre, 8 adultos"]);
        }
        else {
            setMsgs([{ id: uid(), k: "a", text: `Hola ${first}, qué gusto leerte de nuevo. ¿A dónde te provoca viajar esta vez?` }]);
            setChips(["Quiero playa en febrero con mi hermana, máximo $5.000", "Algo de cultura que no conozca, en mayo", "Cancún en Semana Santa, 2 adultos y 2 niños"]);
        }
    }, [c.id, rk, s.ui.seed && s.ui.seed.id]); // eslint-disable-line
    const items = cur ? buildItems(cur, sel).concat(extras) : [];
    const tot = sum(items, l => l.sellPrice), net = sum(items, l => l.netCost), mg = tot - net, mgp = tot ? mg / tot * 100 : 0;
    const slashOpen = aud === "asesor" && input.startsWith("/") && !busy;
    const slashList = SLASH.filter(x => x.cmd.startsWith(input.trim().split(" ")[0]));
    async function ask(text) {
        text = (text || input).trim();
        if (!text || busy)
            return;
        setInput("");
        setChips([]);
        setBusy(true);
        add({ k: "u", text });
        await sleep(350);
        const q = parseQuery(text);
        let final;
        if (cur && !hitl.done && /pagar|reserv|bloque|\bs[ií]\b|dale|listo/i.test(text) && !q.dest && !q.tag) {
            final = hitl.step === 0 ? "Perfecto. Pasé tu solicitud al asesor: revisa la reserva y te llega un enlace de pago seguro." : "Tu asesor ya está revisando la reserva; te aviso apenas esté lista.";
            if (hitl.step === 0)
                requestBooking(true);
        }
        else if (cur && /traslad|incluye/i.test(text) && !q.dest)
            final = `Incluye traslados aeropuerto–hotel de ida y vuelta, seguro de viaje y asistencia por WhatsApp durante todo el viaje.`;
        else {
            if (!q.dest && leadTrip)
                q.dest = leadTrip.destKey;
            if (!q.dest && !q.tag)
                q.tag = "playa";
            q.exclude = c.history;
            const r = searchTrip({ ...q, ad: q.ad || 2 });
            const bi = r.hotels.findIndex(h => /boutique/i.test(h.n + h.perk));
            const s0 = { f: 2, h: bi >= 0 && c.kind === "vip" ? bi : 1 };
            const ex = pnr && tripOf(s, pnr);
            const id = ex && isQuote(ex.status) ? pnr : leadTrip ? leadTrip.pnr : nextPnr(s);
            const mi2 = MESES.findIndex(m => m.toLowerCase() === r.mes.toLowerCase());
            dispatch({ type: "QUOTE_UPSERT", pnr: id, clientId: c.id, destKey: r.key, pax: r.ad + r.ni, departs: `2027-${pad(mi2 + 1)}-12`, items: buildItems(r, s0) });
            setCur(r);
            setSelRaw(s0);
            setPnr(id);
            setExtras([]);
            setHitl({ step: 0, mode: "deposit", done: null });
            add({ k: "opts", trip: r, pnr: id });
            const t0 = sum(buildItems(r, s0), l => l.sellPrice), first = c.name.split(" ")[0];
            const tpl = `${first}, te armé ${r.d.n} en ${r.mes}: ${r.flights[s0.f].air} con ${r.hotels[s0.h].n}, ${fmt(t0)} en total${r.max ? (t0 <= r.max ? ", dentro de tu presupuesto" : ", un poco sobre tu presupuesto; puedo ajustar el hotel") : ""}. ¿Te reservo con el 30% o prefieres que bloquee la tarifa 24 horas?`;
            const ai = aiOn ? await askClaude(`Eres el Concierge VIP de Marketing VIP, agencia ecuatoriana de viajes premium (Quito). Escribe UNA respuesta de WhatsApp en español neutro y cálido, máximo 3 líneas, sin listas ni markdown, sin mencionar costos internos ni márgenes. Cliente: ${c.name}; preferencias: ${c.prefs}. Las opciones ya se ven en pantalla: recomienda la combinación y por qué, y termina preguntando si reserva con el 30% o bloquea la tarifa 24 horas. Datos: destino ${r.d.n}, mes ${r.mes}, vuelo ${r.flights[s0.f].air}, hotel ${r.hotels[s0.h].n}, total ${fmt(t0)}${r.max ? ", presupuesto " + fmt(r.max) : ""}. El cliente escribió: «${text}»`) : null;
            final = (ai || tpl).trim();
        }
        add({ k: "a", text: final });
        setBusy(false);
    }
    const needQuote = () => { if (!cur || hitl.done) {
        toast(hitl.done ? "Esta cotización ya se emitió. Genera otra para continuar." : "Primero genera una cotización.", "info");
        return true;
    } return false; };
    function requestBooking(silent) {
        if (needQuote())
            return;
        dispatch({ type: "HITL_PREPARE", pnr, items, mode: "deposit", clientId: c.id });
        setHitl({ step: 1, mode: "deposit", done: null });
        add({ k: "sys", text: "Solicitud de reserva enviada. Tu asesor la revisa y te llega un enlace de pago seguro." });
        if (!silent)
            toast("Solicitud enviada a tu asesor.");
    }
    function prepare(mode) {
        if (needQuote())
            return;
        dispatch({ type: "HITL_PREPARE", pnr, items, mode, clientId: c.id });
        setHitl({ step: 1, mode, done: null });
        setAud("asesor");
        add({ k: "sys", text: `Reserva ${pnr} preparada (${mode === "deposit" ? "depósito 30%" : "bloqueo " + HOLD_H + " h"}). Pendiente de revisión del asesor.` });
    }
    function review() {
        dispatch({ type: "HITL_REVIEW", pnr, clientId: c.id, summary: `Asesor revisó ${pnr}: neto ${fmt(net)}, margen ${mgp.toFixed(1)}%, ${hitl.mode === "deposit" ? "depósito " + fmt(tot * 0.3) : "bloqueo hasta " + expiry()}` });
        setHitl(h => ({ ...h, step: 2 }));
    }
    function confirm() {
        if (hitl.mode === "deposit") {
            const ref = "VCH " + (665000 + Math.floor(Math.random() * 900));
            dispatch({ type: "QUOTE_CONFIRM", pnr, items, ref });
            add({ k: "ok", pnr, dep: Math.round(tot * 0.3), tot, dest: cur.d.n, code: cur.d.c, client: c.name, mes: cur.mes, pax: cur.ad + cur.ni, mode: "deposit", air: cur.flights[sel.f].air, hora: cur.flights[sel.f].hora, hotel: cur.hotels[sel.h].n });
            add({ k: "a", text: `Listo. ${pnr} está confirmada y el recibo llegó por WhatsApp. ${s.sellers.find(x => x.id === (c.seller || "gabriela")).n} te llama mañana para afinar detalles.` });
            toast(`${pnr} abonada: saldo, Pagos y Comisiones actualizados.`);
        }
        else {
            const until = expiry();
            dispatch({ type: "QUOTE_HOLD_CONFIRM", pnr, items, until, clientId: c.id });
            add({ k: "ok", pnr, dep: 0, tot, dest: cur.d.n, code: cur.d.c, client: c.name, mes: cur.mes, pax: cur.ad + cur.ni, mode: "hold", until });
            add({ k: "a", text: `Listo, bloqueé la tarifa de ${pnr} hasta el ${until}. Cuando quieras confirmamos con el 30%.` });
            toast(`${pnr} bloqueada hasta el ${until}.`);
        }
        setHitl(h => ({ ...h, step: 3, done: h.mode }));
    }
    function runSlash(cmd) {
        setInput("");
        setMi(0);
        if (cmd === "/bloquear-tarifa")
            prepare("hold");
        else if (cmd === "/pedir-deposito")
            prepare("deposit");
        else if (cmd === "/enviar-propuesta") {
            if (!cur) {
                toast("Primero genera una cotización.", "info");
                return;
            }
            dispatch({ type: "WA_SEND", pnr, clientId: c.id, total: tot });
            add({ k: "sys", text: `Propuesta ${pnr} enviada por WhatsApp, sin costos internos.` });
            setAud("cliente");
            toast("Propuesta enviada por WhatsApp.");
        }
    }
    function onKey(e) {
        if (!slashOpen || slashList.length === 0)
            return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setMi(i => (i + 1) % slashList.length);
        }
        else if (e.key === "ArrowUp") {
            e.preventDefault();
            setMi(i => (i - 1 + slashList.length) % slashList.length);
        }
        else if (e.key === "Enter" || e.key === "Tab") {
            e.preventDefault();
            runSlash(slashList[Math.min(mi, slashList.length - 1)].cmd);
        }
        else if (e.key === "Escape") {
            e.preventDefault();
            setInput("");
        }
    }
    function Opts({ r, id }) {
        const isCur = r === cur, live = isCur && !hitl.done, sl = isCur ? sel : { f: -1, h: -1 }, it = buildItems(r, isCur ? sel : { f: 2, h: 1 }).concat(isCur ? extras : []), t = sum(it, l => l.sellPrice), n = sum(it, l => l.netCost), over = r.max && t > r.max;
        const fItem = i => buildItems(r, { f: i, h: 0 })[0], hItem = i => buildItems(r, { f: 0, h: i })[1];
        const Radio = ({ on }) => <span
            className="flex items-center justify-center rounded-full"
            style={{ width: 14, height: 14, border: "1px solid " + (on ? "#14140F" : "#D2D2C8") }}>
            {on && <span
                className="rounded-full"
                style={{ width: 6, height: 6, background: "#14140F" }} />}
        </span>;
        const adv = aud === "asesor";
        const row = (k, i, title, sub, lit) => (<button
            key={k + i}
            role="radio"
            aria-checked={sl[k] === i}
            disabled={!live}
            onClick={() => setSel(x => ({ ...x, [k]: i }))}
            className={"w-full grid gap-2 items-center px-3 py-2.5 text-left bt " + (sl[k] === i ? "sb" : "hv")}
            style={{ gridTemplateColumns: adv ? "18px minmax(0,1.6fr) minmax(0,.8fr) minmax(0,.8fr) minmax(0,1fr)" : "18px minmax(0,1fr) auto" }}>
            {Radio({ on: sl[k] === i })}
            <span className="min-w-0">
                <span className="font-semibold text-sm">
                    {title}
                </span>
                <span className="block text-xs mut truncate">
                    {sub}
                </span>
                {adv && <span className="block mt-1">
                    <ParBadge p={lit.rateParity} />
                </span>}
            </span>
            {adv ? <React.Fragment>
                <span className="text-right">
                    <span className="block text-xs mut">
                        Neto
                    </span>
                    <span className="tn text-sm">
                        {fmt(lit.netCost)}
                    </span>
                </span>
                <span className="text-right">
                    <span className="block text-xs mut">
                        Venta
                    </span>
                    <span className="tn text-sm font-medium">
                        {fmt(lit.sellPrice)}
                    </span>
                </span>
                <span className="text-right">
                    <span className="block text-xs mut">
                        Margen
                    </span>
                    <span className="tn text-sm">
                        {fmt(lit.marginAmount)}
                    </span>
                    {" "}
                    <span className="tn text-xs mut">
                        {lit.marginPct}
                        %
                    </span>
                </span>
            </React.Fragment> : <span className="tn text-sm font-medium text-right">
                {fmt(lit.sellPrice)}
            </span>}
        </button>);
        return (
            <div
                className="sf bd rounded-lg overflow-hidden fi shim self-stretch shrink-0">
                {adv ? <div className="px-3 py-2 flex flex-wrap items-center gap-2 text-xs mut sb">
                    <Plane size={14} />
                    <span className="nm ink">
                        {id}
                    </span>
                    <span className="nm ink">
                        {"UIO \u2192 "}
                        {r.d.c}
                    </span>
                    {r.d.n}
                    {" \u00B7 "}
                    {r.mes}
                    {" \u00B7 "}
                    <span className="tn">
                        {r.ad + r.ni}
                    </span>
                    {" pax"}
                    <span className="ml-auto">
                        Vista interna
                    </span>
                </div>
                    : <div className="px-5 pt-5 pb-3">
                    <div className="lbl">
                        {c.kind === "web" ? "Tu propuesta" : "Propuesta para " + c.name.split(" ")[0]}
                    </div>
                    <div className="ed text-2xl mt-1">
                        {r.d.n}
                    </div>
                    <div className="text-sm mut">
                        {r.mes}
                        {" 2027 \u00B7 "}
                        {r.noches}
                        {" noches \u00B7 "}
                        {r.ad + r.ni}
                        {" viajeros \u00B7 salida desde Quito"}
                    </div>
                </div>}
                <div className={adv ? "" : "px-2"}>
                    {!adv && <div className="px-3 pt-2 text-xs mut">
                        Elige tu vuelo
                    </div>}
                    {r.flights.map((f, i) => row("f", i, f.air, `${f.tag} · ${f.hora} · ${f.esc ? f.esc + " escala" + (f.esc > 1 ? "s" : "") : "directo"} · ${durTxt(f.dur)}`, fItem(i)))}
                    {!adv && <div className="px-3 pt-3 text-xs mut">
                        Elige tu hotel
                    </div>}
                    {r.hotels.map((h, i) => row("h", i, h.n, `${h.st} estrellas · ${h.perk}`, hItem(i)))}
                    {isCur && extras.length > 0 && <React.Fragment>
                        <div className="px-3 pt-3 pb-1 text-xs mut bt">
                            Mejoras elegidas en 3D
                        </div>
                        {extras.map(e => <div key={e.id} className="px-3 py-2 flex justify-between gap-3 text-sm">
                            <span>
                                {e.desc}
                            </span>
                            <span className="tn font-medium">
                                {fmt(e.sellPrice)}
                            </span>
                        </div>)}
                    </React.Fragment>}
                </div>
                <div className="bt px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
                    {adv ? <React.Fragment>
                        <div>
                            <div className="text-xs mut">
                                Neto
                            </div>
                            <div className="tn font-medium">
                                {fmt(n)}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs mut">
                                Venta
                            </div>
                            <div className="tn font-semibold text-lg">
                                {fmt(t)}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs mut">
                                Margen
                            </div>
                            <div className="tn font-medium">
                                {fmt(t - n)}
                                {" \u00B7 "}
                                {((t - n) / t * 100).toFixed(1)}
                                %
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {["parity", "undercut", "higher"].map(p => { const k2 = it.filter(l => l.rateParity === p).length; return k2 ? <span key={p} className="inline-flex items-center gap-1">
                                <ParBadge p={p} />
                                <span className="tn text-xs mut">
                                    ×
                                    {k2}
                                </span>
                            </span> : null; })}
                        </div>
                    </React.Fragment> : <React.Fragment>
                        <div className="flex-1">
                            <div className="text-xs mut">
                                Incluye vuelos, hotel, traslados y seguro de viaje
                            </div>
                            {r.max ? <Status k={over ? "warn" : "ok"}>
                                {over ? "Un poco sobre tu presupuesto" : "Dentro de tu presupuesto"}
                            </Status> : null}
                        </div>
                        <div className="text-right">
                            <div className="text-xs mut">
                                Total
                            </div>
                            <div className="tn text-2xl font-semibold">
                                {fmt(t)}
                            </div>
                            <div className="text-xs mut">
                                {"Reserva con "}
                                <span className="tn">
                                    {fmt(t * 0.3)}
                                </span>
                            </div>
                        </div>
                    </React.Fragment>}
                </div>
                {live && id === pnr && adv && Hitl()}
                {live && id === pnr && !adv && <div
                    className="bt px-4 py-3 flex flex-wrap items-center justify-between gap-3 sb">
                    {hitl.step === 0 ? <React.Fragment>
                        <span className="text-xs mut" style={{ maxWidth: "46ch" }}>
                            Reservas con el 30%. Tu asesor confirma y te envía un enlace de pago seguro.
                        </span>
                        <button className="b1" onClick={() => requestBooking()}>
                            {"Quiero reservar \u00B7 "}
                            <span className="tn">
                                {fmt(t * 0.3)}
                            </span>
                        </button>
                    </React.Fragment> : <Status k="warn">
                        Tu asesor está revisando la reserva
                    </Status>}
                </div>}
            </div>
        );
    }
    function Hitl() {
        const steps = ["Preparar reserva", "Revisar margen y vencimiento", "Confirmar y emitir"], st = hitl.step;
        const ok = mgp >= MIN_MARGIN;
        return (
            <div className="bt">
                <ol className="grid grid-cols-3 bb">
                    {steps.map((l, i) => { const done = st > i, curS = st === i; return (
                        <li
                            key={l}
                            className={"px-3 py-2.5 flex items-center gap-2 text-xs " + (i ? "bl " : "") + (curS ? "sf" : "sb")}>
                            <span
                                className="flex items-center justify-center rounded-full tn font-semibold shrink-0"
                                style={{ width: 20, height: 20, background: done ? "#14140F" : "#FFFFFF", color: done ? "#FAFAF5" : "#14140F", border: "1px solid " + (done || curS ? "#14140F" : "#D2D2C8") }}>
                                {done ? <Check size={11} strokeWidth={3} /> : i + 1}
                            </span>
                            <span className={curS ? "font-semibold ink" : done ? "ink" : "mut"}>
                                {l}
                            </span>
                        </li>
                    ); })}
                </ol>
                <div className="px-4 py-3 flex flex-col gap-3">
                    {hitl.reset && st === 0 && <Status k="warn">
                        Cambiaste la selección: vuelve a preparar la reserva.
                    </Status>}
                    {st === 0 && <div className="flex flex-wrap items-center gap-3">
                        <div className="seg" role="group" aria-label="Tipo de reserva">
                            <SegPill />
                            {[["deposit", "Depósito 30%"], ["hold", "Bloqueo " + HOLD_H + " h"]].map(([k, l]) => <button
                                key={k}
                                aria-pressed={hitl.mode === k}
                                onClick={() => setHitl(h => ({ ...h, mode: k }))}>
                                {l}
                            </button>)}
                        </div>
                        <button className="b1" onClick={() => prepare(hitl.mode)}>
                            Preparar reserva
                            <ArrowRight size={14} />
                        </button>
                        <span className="text-xs mut">
                            Queda registrada como «Preparada». Nada se cobra todavía.
                        </span>
                    </div>}
                    {st >= 1 && <div
                        className="grid grid-cols-2 md:grid-cols-4 bd rounded-md"
                        style={{ gap: 1, background: "#D2D2C8" }}>
                        {[["Costo neto", <span className="tn">
                            {fmt(net)}
                        </span>], ["Margen", <span className="tn">
                            {fmt(mg)}
                            {" \u00B7 "}
                            {mgp.toFixed(1)}
                            %
                        </span>, ok ? "ok" : "warn", ok ? `Sobre el mínimo de ${MIN_MARGIN}%` : `Bajo el mínimo de ${MIN_MARGIN}%`], [hitl.mode === "deposit" ? "Depósito a cobrar" : "Bloqueo", hitl.mode === "deposit" ? <span className="tn">
                            {fmt(tot * 0.3)}
                        </span> : <span className="tn">
                            {HOLD_H}
                            {" h"}
                        </span>], ["Vence", <span className="tn">
                            {expiry()}
                        </span>]].map(([l, v, k2, note]) => <div key={l} className="sf px-3 py-2">
                            <div className="text-xs mut">
                                {l}
                            </div>
                            <div className="text-sm font-medium">
                                {v}
                            </div>
                            {note && <Status k={k2}>
                                {note}
                            </Status>}
                        </div>)}
                    </div>}
                    {st >= 1 && <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Lock size={13} className="mut" />
                        <span className="mut">
                            Enlace de pago seguro
                        </span>
                        <span className="nm ink bd rounded px-1.5">
                            pay.mvevip.com/l/
                            {tokFor(pnr)}
                        </span>
                        <span className="mut">
                            El cliente paga con su banco (Datafast con verificación 3-D Secure); la tarjeta nunca pasa por el chat ni por el asesor.
                        </span>
                    </div>}
                    {st === 1 && <div className="flex flex-wrap items-center gap-3">
                        <button className="b1" onClick={review}>
                            <Check size={14} />
                            Revisar margen y vencimiento
                        </button>
                        <span className="text-xs mut">
                            Deja constancia de la revisión del asesor.
                        </span>
                    </div>}
                    {st === 2 && <div className="flex flex-wrap items-center gap-3">
                        <button className="b1" onClick={confirm}>
                            {hitl.mode === "deposit" ? <CreditCard size={14} /> : <Lock size={14} />}
                            Confirmar y emitir
                        </button>
                        <button className="b2" onClick={() => setHitl(h => ({ ...h, step: 0 }))}>
                            Volver
                        </button>
                        <span className="text-xs mut">
                            {hitl.mode === "deposit" ? "Pasa el viaje a «Abonado», registra el cobro y actualiza el saldo." : "Pasa el viaje a «Bloqueado» hasta el vencimiento."}
                        </span>
                    </div>}
                </div>
            </div>
        );
    }
    const myTrips = s.trips.filter(t => t.clientId === c.id), leads = s.clients.filter(x => x.kind === "lead");
    const trace = s.auditLog.filter(a => a.clientId === c.id).slice(0, 14);
    return (
        <div className="g2 min-h-full">
            <div
                className="flex flex-col min-h-0"
                style={{ height: "calc(100vh - 48px)" }}>
                <div className="px-6 py-3 bb sf flex flex-wrap items-center gap-3">
                    <div className="flex-1" style={{ minWidth: 220 }}>
                        {aud === "cliente" ? <React.Fragment>
                            <h1 className="ed text-2xl">
                                Concierge IA
                            </h1>
                            <p className="text-xs mut mt-0.5">
                                Te respondo al instante y un asesor confirma cada reserva.
                            </p>
                        </React.Fragment> : <React.Fragment>
                            <h1 className="ed text-2xl">
                                {"Conversaci\u00F3n con "}
                                {c.name}
                            </h1>
                            <p className="text-xs mut mt-0.5">
                                {"Vista asesor \u00B7 escribe "}
                                <span className="kbd">
                                    /
                                </span>
                                {" para atajos"}
                            </p>
                        </React.Fragment>}
                    </div>
                    <button
                        className="text-xs mut hv rounded-md px-2 py-1 inline-flex items-center gap-1.5"
                        aria-pressed={aud === "asesor"}
                        onClick={() => setAud(a => a === "cliente" ? "asesor" : "cliente")}
                        title="Cambiar de vista">
                        {aud === "cliente" ? <React.Fragment>
                            <Lock size={12} />
                            Vista asesor
                        </React.Fragment> : <React.Fragment>
                            <ArrowRight size={12} style={{ transform: "rotate(180deg)" }} />
                            Volver a vista cliente
                        </React.Fragment>}
                    </button>
                    {aud === "asesor" && <Status k={aiOn ? "act" : "off"}>
                        {aiOn ? "IA en vivo" : "Respuestas de guion"}
                    </Status>}
                </div>
                <div
                    ref={scRef}
                    className="chat cq flex-1 overflow-y-auto scr px-6 py-5 flex flex-col gap-3 cv">
                    {msgs.map(m => m.k === "u" ? <div
                        key={m.id}
                        className="fi self-end inkbg rounded-lg px-3.5 py-2.5 text-sm"
                        style={{ maxWidth: "75%" }}>
                        {m.text}
                    </div>
                        : m.k === "a" ? <div
                        key={m.id}
                        className="fi self-start sf bd rounded-lg px-3.5 py-2.5 text-sm"
                        style={{ maxWidth: "75%", whiteSpace: "pre-wrap" }}>
                        {m.text}
                    </div>
                            : m.k === "sys" ? <div
                        key={m.id}
                        className="fi self-center text-xs mut text-center px-3 py-1 rounded-full sb"
                        style={{ maxWidth: "85%" }}>
                        {m.text}
                    </div>
                                : m.k === "opts" ? <React.Fragment key={m.id}>
                        {Opts({ r: m.trip, id: m.pnr })}
                    </React.Fragment>
                                    : <React.Fragment key={m.id}>
                        <BoardingPass m={m} />
                        {m.mode === "deposit" && <TravelDay m={m} />}
                    </React.Fragment>)}
                    {busy && <div className="self-start text-xs mut px-1">
                        El agente está trabajando…
                    </div>}
                </div>
                {chips.length > 0 && <div className="px-6 pt-3 flex flex-wrap gap-2 cv bt">
                    {chips.map(x => <button key={x} className="b2" style={{ fontSize: 12.5 }} onClick={() => ask(x)}>
                        {x}
                    </button>)}
                </div>}
                <form
                    className="px-6 py-3 flex gap-2 cv relative"
                    onSubmit={e => { e.preventDefault(); if (slashOpen && slashList.length)
                            runSlash(slashList[Math.min(mi, slashList.length - 1)].cmd);
                        else
                            ask(); }}>
                    {slashOpen && <ul
                        role="listbox"
                        id="slash-list"
                        aria-label="Comandos"
                        className="slash absolute rounded-lg overflow-hidden"
                        style={{ left: 24, bottom: "100%", marginBottom: -4, width: "min(440px, calc(100% - 48px))", backgroundColor: "#FFFFFF", opacity: 1, border: "1px solid #D2D2C8", boxShadow: "0 10px 28px -14px rgba(20,20,15,.28)", zIndex: 50 }}>
                        <li className="px-3 pt-2 pb-1 text-xs mut" role="presentation">
                            Atajos del asesor
                        </li>
                        {slashList.length === 0 && <li className="px-3 py-2 text-sm mut">
                            Sin comandos para «
                            {input}
                            ».
                        </li>}
                        {slashList.map((x, i) => <li
                            key={x.cmd}
                            id={"slash-" + i}
                            role="option"
                            aria-selected={i === mi}
                            onMouseDown={e => { e.preventDefault(); runSlash(x.cmd); }}
                            onMouseMove={() => setMi(i)}
                            className={"mx-1 mb-1 px-2.5 py-2 rounded-md cursor-pointer flex items-center gap-3 " + (i === mi ? "sb" : "")}>
                            <span className="nm text-sm ink">
                                {x.cmd}
                            </span>
                            <span className="text-xs mut flex-1">
                                {x.d}
                            </span>
                            {i === mi && <CornerDownLeft size={14} className="mut" />}
                        </li>)}
                    </ul>}
                    <input
                        ref={inRef}
                        className="inp"
                        value={input}
                        onChange={e => { setInput(e.target.value); setMi(0); }}
                        onKeyDown={onKey}
                        placeholder={aud === "cliente" ? "Escribe tu mensaje…" : "Escribe como " + c.name.split(" ")[0] + ", o / para atajos"}
                        aria-label="Mensaje"
                        role="combobox"
                        aria-expanded={slashOpen}
                        aria-controls="slash-list"
                        aria-activedescendant={slashOpen ? "slash-" + mi : undefined}
                        autoComplete="off" />
                    <button className="b1" type="submit" disabled={busy}>
                        <Send size={14} />
                        Enviar
                    </button>
                </form>
            </div>
            {aud === "cliente" ? <aside className="sf flex flex-col">
                <div className="px-5 py-4 bb">
                    <div className="lbl mb-1">
                        Tu viaje
                    </div>
                    <div className="ed text-xl">
                        {c.kind === "web" ? "Hola" : "Hola, " + c.name.split(" ")[0]}
                    </div>
                    <div className="text-xs mut">
                        {"Tu asesora: "}
                        {s.sellers.find(x => x.id === (c.seller || "gabriela")).n}
                        {" \u00B7 responde por WhatsApp"}
                    </div>
                </div>
                <div className="bb">
                    <div className="px-5 pt-3 pb-1 lbl">
                        Tus viajes
                    </div>
                    <ul className="dv">
                        {myTrips.length === 0 && <li className="px-5 py-3 text-sm mut">
                            Aún no tienes viajes. Pide una cotización en el chat.
                        </li>}
                        {myTrips.map(t => <li key={t.pnr} className="px-5 py-2.5 text-sm">
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-medium">
                                    {DEST[t.destKey].n}
                                </span>
                                <TripStatus st={t.status} />
                            </div>
                            <div className="text-xs mut mt-0.5">
                                {t.departs ? "Sale el " + dShort(t.departs) : "Fecha por definir"}
                                {" \u00B7 "}
                                <span className="tn">
                                    {t.pax}
                                </span>
                                {" viajeros"}
                                {t.lineItems.length ? <React.Fragment>
                                    {" \u00B7 "}
                                    <span className="tn">
                                        {fmt(tTotal(t))}
                                    </span>
                                </React.Fragment> : null}
                            </div>
                        </li>)}
                    </ul>
                </div>
                <div className="px-5 py-4">
                    <div className="lbl mb-2">
                        Cómo reservas
                    </div>
                    <ol className="flex flex-col gap-2.5 text-sm">
                        {["Eliges vuelo y hotel en la propuesta.", "Tocas «Quiero reservar»: tu asesor revisa precio y disponibilidad.", "Te llega un enlace de pago seguro por el 30%; el saldo se paga hasta 30 días antes."].map((x, i) => <li key={i} className="flex gap-2.5">
                            <span
                                className="flex items-center justify-center rounded-full tn text-xs font-semibold shrink-0"
                                style={{ width: 20, height: 20, border: "1px solid #D2D2C8" }}>
                                {i + 1}
                            </span>
                            <span>
                                {x}
                            </span>
                        </li>)}
                    </ol>
                </div>
            </aside> : <aside className="sf flex flex-col">
                <div className="px-5 py-4 bb">
                    <div className="lbl mb-1">
                        Expediente en el ERP
                    </div>
                    <div className="ed text-xl">
                        {c.name}
                    </div>
                    <div className="text-xs mut">
                        {c.city}
                        {" \u00B7 "}
                        {c.source}
                        {c.points ? <React.Fragment>
                            {" \u00B7 "}
                            <span className="tn">
                                {c.points.toLocaleString("es-EC").replace(/,/g, ".")}
                            </span>
                            {" puntos VIP"}
                        </React.Fragment> : null}
                    </div>
                </div>
                <div className="px-5 py-2 bb">
                    <KV
                        rows={[["Prefiere", c.prefs], ["Viaja con", c.travelsWith], ["Historial", c.history.length ? c.history.map(k => DEST[k].n).join(", ") : "Sin viajes previos"]]} />
                </div>
                <div className="bb">
                    <div className="px-5 pt-3 pb-1 lbl">
                        Viajes
                    </div>
                    <ul className="dv">
                        {myTrips.map(t => <li
                            key={t.pnr}
                            className="px-5 py-2 flex items-center justify-between gap-2 text-sm">
                            <span>
                                <span className="nm">
                                    {t.pnr}
                                </span>
                                {" "}
                                <span className="mut">
                                    {"\u00B7 "}
                                    {DEST[t.destKey].n}
                                </span>
                            </span>
                            <TripStatus st={t.status} />
                        </li>)}
                    </ul>
                </div>
                <div className="bb">
                    <div className="px-5 pt-3 pb-1 lbl">
                        Bandeja de leads del kiosco
                    </div>
                    <ul className="dv">
                        {leads.length === 0 && <li className="px-5 py-2 text-sm mut">
                            Sin leads abiertos.
                        </li>}
                        {leads.map(l => { const t = s.trips.find(x => x.clientId === l.id); return (
                            <li
                                key={l.id}
                                className={"px-5 py-2 flex items-center justify-between gap-2 text-sm " + (l.id === c.id ? "sb" : "")}>
                                <span>
                                    <span className="font-semibold">
                                        {l.name}
                                    </span>
                                    {" "}
                                    <span className="mut">
                                        {"\u00B7 "}
                                        {t ? DEST[t.destKey].c : ""}
                                        {" "}
                                        {t && t.status !== "lead" ? "· " + ST[t.status][0].toLowerCase() : ""}
                                    </span>
                                </span>
                                {l.id !== c.id && <button className="lnk text-xs font-medium" onClick={() => setFocus(l.id)}>
                                    Atender
                                </button>}
                            </li>
                        ); })}
                    </ul>
                </div>
                <div className="px-5 py-3 bb flex items-center justify-between">
                    <h2 className="text-sm font-semibold">
                        Actividad de agentes con este cliente
                    </h2>
                    <button className="b2" onClick={() => setRk(x => x + 1)}>
                        <RotateCcw size={14} />
                        Reiniciar
                    </button>
                </div>
                <ol className="flex-1 overflow-y-auto scr dv">
                    {trace.length === 0 && <li className="px-5 py-4 text-sm mut">
                        Sin acciones todavía.
                    </li>}
                    {trace.map(a => <AuditRow key={a.id} a={a} />)}
                </ol>
            </aside>}
        </div>
    );
}
/* ================= KIOSCO UIO ================= */
const FLIGHTS = {
    ontime: { board: "A TIEMPO", tab: "A tiempo", st: "ok", code: "AV 8374", route: "UIO → MIA", gate: "Puerta A4", time: "13:45", status: "Vuelo a tiempo", note: "Embarque 13:05", destKey: "crucero",
        offer: { kind: "Paquete exprés", title: "Crucero por el Caribe desde Miami", body: "8 noches con cabina con balcón y traslado puerto–aeropuerto. Reserva desde el avión por WhatsApp.", price: "desde $2.920 por persona", benefit: "Paquete exprés Caribe" } },
    delayed: { board: "DEMORADO +1H40", tab: "Demorado", st: "warn", code: "KL 752", route: "UIO → AMS → ATH", gate: "Puerta A9", time: "15:20", status: "Vuelo demorado +1h 40m", note: "Nueva salida 17:00", destKey: "grecia",
        offer: { kind: "Asistencia inmediata", title: "Acceso a Sala VIP + reprotección asistida", body: "Tu conexión a Atenas queda en riesgo. Un asesor revisa la reprotección con KLM mientras esperas en la sala.", price: "Sin costo para clientes Marketing VIP", benefit: "Sala VIP + reprotección" } },
    tight: { board: "CONEXIÓN 45 MIN", tab: "Conexión ajustada", st: "bad", code: "CM 432", route: "UIO → PTY → CUN", gate: "Puerta A2", time: "11:10", status: "Conexión ajustada · 45 min en PTY", note: "Llegada PTY 13:05 · sale 13:50", destKey: "cancun",
        offer: { kind: "Beneficio VIP", title: "Fast track y asistencia de conexión en Tocumen", body: "Un agente te espera en la puerta para llevarte a la conexión a Cancún. Si la pierdes, te reprotegemos sin costo.", price: "Incluido con tu código VIP", benefit: "Fast track en PTY" } },
};
const SCAN_NAMES = [["María Belén Ortiz", "+593 98 412 7730"], ["Diego Paredes", "+593 99 815 2204"], ["Carolina Vega", "+593 96 230 4418"], ["Andrés Salazar", "+593 98 776 0153"]];
function QR({ seed = "mvevip", size = 168 }) {
    const n = 25, cells = [];
    let h = [...seed].reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) >>> 0, 5381);
    const rnd2 = () => { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    const finder = (x, y) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
    for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++)
            if (!finder(x, y) && rnd2() < 0.47)
                cells.push([x, y]);
    const F = ({ x, y }) => <g>
        <rect x={x} y={y} width="7" height="7" fill="#14140F" />
        <rect x={x + 1} y={y + 1} width="5" height="5" fill="#FFFFFF" />
        <rect x={x + 2} y={y + 2} width="3" height="3" fill="#14140F" />
    </g>;
    return (
        <svg
            viewBox={`-2 -2 ${n + 4} ${n + 4}`}
            width={size}
            height={size}
            role="img"
            aria-label={"C\u00F3digo QR ilustrativo para abrir WhatsApp"}
            shapeRendering="crispEdges"
            style={{ display: "block" }}>
            <rect x="-2" y="-2" width={n + 4} height={n + 4} fill="#FFFFFF" />
            {cells.map(([x, y]) => <rect key={x + "-" + y} x={x} y={y} width="1" height="1" fill="#14140F" />)}
            <F x={0} y={0} />
            <F x={n - 7} y={0} />
            <F x={0} y={n - 7} />
        </svg>
    );
}
const quitoTime = () => { try {
    return new Intl.DateTimeFormat("es-EC", { timeZone: "America/Guayaquil", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
}
catch (e) {
    return hhmm();
} };
function KioscoView() {
    const { state: s, dispatch, toast, go, setFocus } = useStore();
    const [fk, setFk] = useState("delayed");
    const [mode, setMode] = useState("idle");
    const [form, setForm] = useState({ n: "", tel: "", d: "grecia" });
    const [done, setDone] = useState(null);
    const [clock, setClock] = useState(quitoTime());
    useEffect(() => { const i = setInterval(() => setClock(quitoTime()), 15000); return () => clearInterval(i); }, []);
    const F = FLIGHTS[fk];
    const pickFlight = k => { setFk(k); setMode("idle"); setDone(null); setForm(f => ({ ...f, d: FLIGHTS[k].destKey })); };
    const scan = () => { const [n, tel] = SCAN_NAMES[s.clients.filter(c => c.source === "Kiosco UIO").length % SCAN_NAMES.length]; dispatch({ type: "STAT", k: "juegos" }); setForm({ n, tel, d: F.destKey }); setMode("form"); };
    function submit(e) {
        e.preventDefault();
        const n = form.n.trim() || "Viajero", code = "VIP-" + Math.random().toString(36).slice(2, 6).toUpperCase(), id = "c" + uid(), pnr = nextPnr(s);
        const seller = ["esteban", "andres", "luis"][s.clients.filter(c => c.kind === "lead").length % 3];
        dispatch({ type: "LEAD_CAPTURE", client: { id, name: n, city: "Quito", kind: "lead", points: 0, since: 2026, prefs: "Interés en " + DEST[form.d].n, travelsWith: "Por definir", history: [], seller, source: "Kiosco UIO", prize: F.offer.benefit, prizeCode: code, phone: form.tel, flight: F.code + " " + F.route, createdAt: hhmm() }, trip: { pnr, clientId: id, origin: "UIO", destKey: form.d, status: "lead", departs: null, pax: 2, seller, lineItems: [] } });
        setDone({ code, pnr, n });
        setMode("done");
        toast(`Lead ${n} creado con ${pnr}: visible en Mapa, Concierge y Actividad de agentes.`);
    }
    const leads = s.clients.filter(c => c.source === "Kiosco UIO"), scans = s.stats.juegos, quoted = leads.filter(l => { const t = s.trips.find(x => x.clientId === l.id); return t && t.status !== "lead"; }).length;
    return (
        <div>
            <ViewHead
                today="Stand con premios y personal"
                next="Pantalla que reacciona al vuelo y entrega el contacto por WhatsApp"
                title="Pantalla de salidas que convierte la espera en un contacto"
                lead={"La pantalla lee el estado del vuelo, ofrece algo \u00FAtil para ese momento y pasa la conversaci\u00F3n a WhatsApp con un QR. Cada escaneo crea un cliente y un viaje en estado lead."} />
            <MetricStrip
                items={[{ n: s.stats.personas, l: "Viajeros frente a la pantalla" }, { n: scans, l: "Escaneos de QR" }, { n: leads.length, l: "Leads creados" }, { n: scans ? leads.length / scans * 100 : 0, f: pct1, l: "Escaneo → lead" }]} />
            <div className="g2">
                <div className="p-6 md:p-8 flex flex-col items-center gap-5 cv">
                    <div
                        className="w-full flex flex-wrap items-center justify-between gap-3"
                        style={{ maxWidth: 420 }}>
                        <span className="lbl">
                            Estado del vuelo para la demo
                        </span>
                        <div className="seg" role="group" aria-label="Estado del vuelo">
                            <SegPill />
                            {Object.entries(FLIGHTS).map(([k, x]) => <button key={k} aria-pressed={fk === k} onClick={() => pickFlight(k)}>
                                {x.tab}
                            </button>)}
                        </div>
                    </div>
                    <div className="w-full" style={{ maxWidth: 380 }}>
                        <div
                            className="flex flex-col overflow-hidden"
                            style={{ aspectRatio: "9 / 16", background: "#FFFFFF", border: "10px solid #14140F", borderRadius: 22 }}>
                            <div
                                className="px-5 py-3 flex items-center justify-between inkbg"
                                style={{ borderRadius: 0 }}>
                                <div>
                                    <div className="text-xs" style={{ opacity: .7 }}>
                                        Mariscal Sucre · Quito
                                    </div>
                                    <div className="text-sm font-semibold">
                                        Terminal internacional · Salidas
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="nm text-xl">
                                        {clock}
                                    </div>
                                    <div className="text-xs" style={{ opacity: .7 }}>
                                        Hora de Quito
                                    </div>
                                </div>
                            </div>
                            <div className="px-5 py-4 bb">
                                <div className="flex items-center justify-between">
                                    <SplitFlap text={F.code} className="nm text-sm" />
                                    <Status k={F.st}>
                                        {F.status}
                                    </Status>
                                </div>
                                <div className="flex items-baseline justify-between mt-2">
                                    <SplitFlap
                                        text={F.route}
                                        className="nm text-2xl"
                                        style={{ letterSpacing: "-.02em" }} />
                                    <SplitFlap text={F.time} className="nm text-lg" />
                                </div>
                                <div className="mt-2 inline-flex items-center gap-2 rounded px-2 py-1 inkbg">
                                    <Dot k={F.st} size={6} />
                                    <SplitFlap text={F.board} className="nm text-xs" style={{ letterSpacing: ".06em" }} />
                                </div>
                                <div className="flex justify-between text-xs mut mt-1">
                                    <span>
                                        {F.gate}
                                    </span>
                                    <span>
                                        {F.note}
                                    </span>
                                </div>
                            </div>
                            {mode === "idle" && <div key={fk} className="fi flex-1 flex flex-col px-5 py-4 gap-4">
                                <div className="bd rounded-lg p-4 sb">
                                    <div className="lbl">
                                        {F.offer.kind}
                                    </div>
                                    <div
                                        className="text-lg font-semibold mt-1"
                                        style={{ letterSpacing: "-.02em", lineHeight: 1.2 }}>
                                        {F.offer.title}
                                    </div>
                                    <p className="text-sm mut mt-1.5">
                                        {F.offer.body}
                                    </p>
                                    <div className="text-sm font-medium mt-2">
                                        {F.offer.price}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 mt-auto">
                                    <div
                                        className="bd rounded-md sf shrink-0 flex items-center justify-center"
                                        style={{ width: 120, height: 120, padding: 6 }}>
                                        <QR seed={fk + F.code} size={106} />
                                    </div>
                                    <div className="text-sm flex-1 min-w-0">
                                        <div className="font-semibold">
                                            Escanea y sigue por WhatsApp
                                        </div>
                                        <p className="mut text-xs mt-1">
                                            Un asesor de Marketing VIP te responde con tu caso y tu vuelo ya cargados.
                                        </p>
                                        <p className="mut text-xs mt-2">
                                            QR ilustrativo de la demo.
                                        </p>
                                    </div>
                                </div>
                                <button className="b1 justify-center py-3 text-sm" onClick={scan}>
                                    Simular escaneo de viajero
                                </button>
                            </div>}
                            {mode === "form" && <form onSubmit={submit} className="fi flex-1 flex flex-col px-5 py-4 gap-2.5">
                                <div className="lbl">
                                    Escaneo recibido · confirma los datos
                                </div>
                                <label className="text-xs mut">
                                    Nombre
                                    <input
                                        className="inp mt-1"
                                        required={true}
                                        value={form.n}
                                        onChange={e => setForm({ ...form, n: e.target.value })} />
                                </label>
                                <label className="text-xs mut">
                                    WhatsApp
                                    <input
                                        className="inp mt-1 nm"
                                        required={true}
                                        type="tel"
                                        value={form.tel}
                                        onChange={e => setForm({ ...form, tel: e.target.value })} />
                                </label>
                                <label className="text-xs mut">
                                    Destino de interés
                                    <select
                                        className="inp mt-1"
                                        value={form.d}
                                        onChange={e => setForm({ ...form, d: e.target.value })}>
                                        {Object.entries(DEST).map(([k, d]) => <option key={k} value={k}>
                                            {d.n}
                                            {" \u00B7 "}
                                            {d.c}
                                        </option>)}
                                    </select>
                                </label>
                                <div className="text-xs mut">
                                    {"Beneficio: "}
                                    <span className="ink font-medium">
                                        {F.offer.benefit}
                                    </span>
                                </div>
                                <div className="mt-auto flex gap-2">
                                    <button className="b1 flex-1 justify-center py-3" type="submit">
                                        <Send size={14} />
                                        Enviar a WhatsApp
                                    </button>
                                    <button className="b2" type="button" onClick={() => setMode("idle")}>
                                        Cancelar
                                    </button>
                                </div>
                            </form>}
                            {mode === "done" && done && <div className="fi flex-1 flex flex-col px-5 py-5 gap-3">
                                <Status k="ok">
                                    Conversación abierta en WhatsApp
                                </Status>
                                <div className="text-xl font-semibold" style={{ letterSpacing: "-.02em" }}>
                                    {"Listo, "}
                                    {done.n.split(" ")[0]}
                                    .
                                </div>
                                <p className="text-sm mut">
                                    {"Te escribimos al n\u00FAmero registrado con tu c\u00F3digo y el detalle de "}
                                    {F.offer.benefit.toLowerCase()}
                                    .
                                </p>
                                <div className="bd rounded-md px-4 py-3 sb">
                                    <div className="text-xs mut">
                                        Código
                                    </div>
                                    <div className="nm text-2xl">
                                        {done.code}
                                    </div>
                                    <div className="text-xs mut mt-1">
                                        {"Viaje "}
                                        <span className="nm ink">
                                            {done.pnr}
                                        </span>
                                        {" creado en estado lead"}
                                    </div>
                                </div>
                                <button
                                    className="b2 justify-center py-3 mt-auto"
                                    onClick={() => { setMode("idle"); setDone(null); }}>
                                    Siguiente viajero
                                </button>
                            </div>}
                        </div>
                    </div>
                </div>
                <aside className="sf">
                    <div className="px-5 py-3 bb">
                        <h2 className="text-sm font-semibold">
                            Leads del kiosco
                        </h2>
                        <p className="text-xs mut">
                            <span className="tn">
                                {quoted}
                            </span>
                            {" de "}
                            <span className="tn">
                                {leads.length}
                            </span>
                            {" ya cotizados"}
                        </p>
                    </div>
                    <ul className="dv bb">
                        {leads.map(l => { const t = s.trips.find(x => x.clientId === l.id); return (
                            <li key={l.id} className="fi px-5 py-2.5 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="font-semibold">
                                        {l.name}
                                    </span>
                                    <span className="nm text-xs mut">
                                        {l.createdAt}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-3 mt-0.5">
                                    <span className="mut text-xs">
                                        {l.prize}
                                        {" \u00B7 "}
                                        <span className="nm">
                                            {t.pnr}
                                        </span>
                                        {" "}
                                        <span className="nm">
                                            {route(t)}
                                        </span>
                                    </span>
                                    <TripStatus st={t.status} />
                                </div>
                                <button
                                    className="lnk text-xs font-medium mt-1 inline-flex items-center gap-1"
                                    onClick={() => { setFocus(l.id); go("concierge"); }}>
                                    {"Atender en Concierge "}
                                    <ArrowRight size={12} />
                                </button>
                            </li>
                        ); })}
                    </ul>
                    <div className="px-5 py-3 bb">
                        <h2 className="text-sm font-semibold">
                            Cómo funcionaría en el stand
                        </h2>
                    </div>
                    <ol className="px-5 py-3 flex flex-col gap-2.5 text-sm">
                        {["Pantalla vertical de 75 pulgadas conectada al estado de vuelos del aeropuerto.", "La oferta cambia según el vuelo: a tiempo, demorado o con conexión ajustada.", "El QR abre WhatsApp con el vuelo y el beneficio ya cargados; el asesor no pide datos dos veces.", "Cada escaneo crea cliente y viaje en el ERP para medir cuántos terminan en venta."].map((t, i) => <li key={i} className="grid grid-cols-12 gap-2">
                            <span className="col-span-1 tn text-xs mut pt-0.5">
                                {i + 1}
                            </span>
                            <span className="col-span-11">
                                {t}
                            </span>
                        </li>)}
                    </ol>
                </aside>
            </div>
        </div>
    );
}
/* ================= CALL CENTER ================= */
const CALL = [
    { w: "ag", t: "Marketing VIP, buenos días, le saluda Gabriela. ¿Con quién tengo el gusto?", chk: "saludo", s: 0 },
    { w: "cl", t: "Buenos días, Roberto Jácome. Les escribí por el crucero por el Caribe.", fill: { Cliente: ["Roberto Jácome", 99], Interés: ["Crucero por el Caribe", 96] }, s: 0.1, tip: ["Cliente identificado", "Cotización MV-0426 abierta. Motivo: cumpleaños 60 de su esposa en octubre. Menciónalo."] },
    { w: "ag", t: "Claro, don Roberto, tengo su cotización. Es para el cumpleaños de su esposa en octubre, ¿verdad?", chk: "identidad", s: 0.2 },
    { w: "cl", t: "Exacto, cumple sesenta. Queremos algo especial, somos los dos.", fill: { Viajeros: ["2 adultos", 97], Fecha: ["Octubre 2027 · día por confirmar", 78], Ocasión: ["Cumpleaños 60 de su esposa", 93] }, s: 0.5, hl: "cumple sesenta" },
    { w: "ag", t: "Qué lindo motivo. Son 8 noches saliendo de Miami, con cabina con balcón.", s: 0.5, tip: ["Defender la cabina con balcón", "La tarifa de Royal Caribbean está sobre mercado: destaca el asesor y los vuelos incluidos."] },
    { w: "cl", t: "¿Y eso en cuánto sale? Porque vi uno en internet mucho más barato.", s: -0.4, hl: "mucho más barato", tip: ["Objeción de precio", "No bajes el precio. Compara lo incluido: vuelos UIO → MIA, seguro ampliado y asesor. Ofrece 12 cuotas sin intereses."] },
    { w: "ag", t: "Le entiendo. El nuestro incluye vuelos desde Quito, seguro ampliado y un asesor todo el viaje. Son 5.840 dólares los dos.", fill: { Presupuesto: ["$6.000 aprox.", 64], Cotización: ["MV-0426 · $5.840", 99] }, s: -0.1 },
    { w: "cl", t: "Mmm, es más de lo que pensaba pagar de una.", s: -0.3, hl: "pagar de una", tip: ["Ofrecer financiamiento", "Reserva con 30% ($1.752) y el resto en 12 cuotas sin intereses con su tarjeta."] },
    { w: "ag", t: "No tiene que ser de una. Reserva con el 30% y el resto lo difiere a 12 meses sin intereses.", chk: "condiciones", s: 0.2 },
    { w: "cl", t: "Ah, así sí. ¿Y para el cumpleaños pueden hacer algo a bordo?", s: 0.6, hl: "algo a bordo", tip: ["Vender el extra", "Cena de celebración con torta y fotógrafo: $140, margen de $45."] },
    { w: "ag", t: "Por supuesto. Les organizo una cena de celebración con torta y fotógrafo, y aviso al barco para la sorpresa.", fill: { Extras: ["Cena de celebración a bordo", 82] }, s: 0.8 },
    { w: "ag", t: "El seguro con cobertura médica ampliada ya está incluido en la cotización.", chk: "seguro", s: 0.6 },
    { w: "cl", t: "Perfecto. ¿Cómo hago para reservar?", s: 0.9, hl: "para reservar", tip: ["Cerrar ahora", "Envía el link de pago del 30% mientras sigue en línea. La tarifa vence el viernes."] },
    { w: "ag", t: "Le envío ahora mismo el link de pago al WhatsApp. La tarifa se mantiene hasta el viernes.", chk: "cierre", s: 0.9 },
    { w: "cl", t: "Perfecto, Gabriela. Muchas gracias.", s: 1 },
];
const CHK = [["saludo", "Saludo con nombre de la agencia"], ["identidad", "Confirmó identidad y motivo"], ["condiciones", "Explicó forma de pago"], ["seguro", "Confirmó seguro de viaje"], ["cierre", "Dio siguiente paso y vigencia"]];
const FKEYS = ["Cliente", "Interés", "Viajeros", "Fecha", "Ocasión", "Presupuesto", "Cotización", "Extras"];
const CONF_MIN = 85;
const mmss = x => pad(Math.floor(x / 60)) + ":" + pad(x % 60);
const PAOLA_CASE = { client: "Andrea Mena", ref: "Avianca · UIO → BOG · 14 dic", penalty: 180, cause: "Cambio de fecha por una cirugía programada; la aerolínea cobra $180 de penalidad y la clienta exige exoneración.", policy: "La política interna permite exonerar hasta $200 con certificado médico y aprobación de supervisión. El certificado ya está adjunto." };
function CallView() {
    const { state: s, dispatch, toast, openExp } = useStore();
    const [i, setI] = useState(0);
    const [play, setPlay] = useState(false);
    const [sec, setSec] = useState(0);
    const [tick, setTick] = useState(0);
    const [side, setSide] = useState(true);
    const [okF, setOkF] = useState({});
    const [exp, setExp] = useState(false);
    const trRef = useRef(null);
    const c = clientOf(s, "roberto"), trip = tripOf(s, "MV-0426"), saved = trip.lineItems.some(l => l.kind === "extra");
    const lines = CALL.slice(0, i), done = i >= CALL.length;
    const fill = Object.assign({}, ...lines.map(l => l.fill || {}));
    const chk = new Set(lines.map(l => l.chk).filter(Boolean));
    const tip = [...lines].reverse().find(l => l.tip);
    const sent = [0, ...lines.map(l => l.s)];
    const last = sent[sent.length - 1];
    const low = FKEYS.filter(k => fill[k] && fill[k][1] < CONF_MIN), pending = low.filter(k => !okF[k]);
    useEffect(() => { if (!play)
        return; const t = setInterval(() => setI(x => { if (x >= CALL.length)
        return x; setSec(v => v + 9 + Math.floor(CALL[x].t.length / 9)); return x + 1; }), 2200); return () => clearInterval(t); }, [play]);
    useEffect(() => { if (done)
        setPlay(false); }, [done]);
    useEffect(() => { if (trRef.current)
        trRef.current.scrollTop = trRef.current.scrollHeight; }, [i]);
    useEffect(() => { const t = setInterval(() => setTick(x => x + 1), 1000); return () => clearInterval(t); }, []);
    const start = () => { if (play) {
        setPlay(false);
        return;
    } if (i === 0) {
        setI(1);
        setSec(6);
    } setPlay(true); setSide(true); };
    const restart = () => { setPlay(false); setI(0); setSec(0); setOkF({}); };
    const sc = last < -0.2 ? "bad" : last > 0.3 ? "ok" : "warn";
    const pts = sent.map((v, k) => `${(k / CALL.length) * 300},${32 - v * 26}`).join(" ");
    const hl = l => { if (!l.hl)
        return l.t; const [a, b] = l.t.split(l.hl); return (
        <React.Fragment>
            {a}
            <span style={{ borderBottom: "2px solid " + SEM.warn }}>
                {l.hl}
            </span>
            {b}
        </React.Fragment>
    ); };
    const history = s.auditLog.filter(a => a.clientId === "roberto").slice(0, 5);
    const confirmField = k => { setOkF(x => ({ ...x, [k]: true })); dispatch({ type: "AUDIT", agent: "callcenter", kind: "write", hitl: "confirmed", summary: `Gabriela R. confirmó el campo «${k}» de MV-0426 (confianza ${fill[k][1]}%)`, clientId: "roberto" }); };
    const canSave = done && pending.length === 0 && !saved;
    return (
        <div className="flex flex-col min-h-full">
            <div className="px-6 md:px-8 py-5 bb sf flex flex-wrap items-center gap-4">
                <div className="flex-1" style={{ minWidth: 260 }}>
                    <div className="flex flex-wrap items-center gap-2 text-xs mut">
                        <span className="nm ink">
                            MV-0426
                        </span>
                        <span className="nm">
                            UIO → MIA
                        </span>
                        <TripStatus st={trip.status} />
                        <span>
                            · Asesora Gabriela R.
                        </span>
                    </div>
                    <h1 className="ed text-3xl mt-1">
                        {c.name}
                    </h1>
                    <p className="text-sm mut">
                        {c.city}
                        {" \u00B7 "}
                        {c.source}
                        {" \u00B7 "}
                        {c.prefs}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className="inline-flex items-center gap-2 bd rounded-md px-3 py-1.5 text-sm sf">
                        <Waveform
                            active={play && !done && i > 0}
                            color={i > 0 && CALL[i - 1].w === "ag" ? "#3B82F6" : "#14140F"} />
                        <span className="text-xs mut whitespace-nowrap" style={{ minWidth: 92 }}>
                            {play && !done && i > 0 ? (CALL[i - 1].w === "ag" ? "Habla Gabriela R." : "Habla Roberto J.") : "Sin audio"}
                        </span>
                        <Dot k={play ? "bad" : done ? "ok" : "off"} />
                        <span>
                            {done ? "Llamada finalizada" : play ? "En llamada" : i ? "En pausa" : "Sin iniciar"}
                        </span>
                        <span className="nm">
                            {mmss(sec)}
                        </span>
                    </span>
                    <button className="b1" onClick={start} disabled={done}>
                        {play ? <Pause size={14} /> : <Play size={14} />}
                        {done ? "Finalizada" : play ? "Pausar" : i ? "Continuar" : "Reproducir"}
                    </button>
                    <button className="b2" onClick={restart} aria-label="Reiniciar llamada">
                        <RotateCcw size={14} />
                    </button>
                    <button
                        className="b2"
                        onClick={() => setSide(x => !x)}
                        aria-pressed={side}
                        aria-label={side ? "Ocultar transcripción" : "Mostrar transcripción"}>
                        {side ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
                        <span className="hidden md:inline">
                            Transcripción
                        </span>
                    </button>
                </div>
            </div>
            <div className="cc flex-1">
                <div className="cq flex-1 min-w-0 p-6 md:p-8 flex flex-col gap-5">
                    <div className="cgrid">
                        <div>
                            <Section
                                title={"Ficha ERP \u00B7 autocompletado"}
                                sub={`Campos con confianza menor a ${CONF_MIN}% requieren confirmación antes de guardar`}
                                right={React.createElement("span", { className: "text-xs mut whitespace-nowrap" },
                                        <span className="tn">
                                            {Object.keys(fill).length}
                                        </span>,
                                        "/",
                                        <span className="tn">
                                            {FKEYS.length}
                                        </span>,
                                        " campos")}
                                pad={false}>
                                <dl className="dv">
                                    {FKEYS.map(k => {
                                        const f = fill[k], isLow = f && f[1] < CONF_MIN, conf = okF[k];
                                        return (
                                            <div
                                                key={k}
                                                className="grid gap-3 items-center px-4 py-2.5 text-sm"
                                                style={{ gridTemplateColumns: "100px minmax(0,1fr) 48px 128px", background: isLow && !conf ? "rgba(245,158,11,.08)" : undefined, boxShadow: isLow && !conf ? "inset 2px 0 0 #F59E0B" : "none" }}>
                                                <dt className="mut">
                                                    {k}
                                                </dt>
                                                <dd className={f ? "font-medium" : "mut"}>
                                                    {f ? f[0] : "—"}
                                                </dd>
                                                <span
                                                    className="tn text-xs text-right"
                                                    style={{ color: f ? (isLow ? "#B45309" : "#047857") : "#6E6E64" }}>
                                                    {f ? f[1] + "%" : ""}
                                                </span>
                                                <span className="text-right">
                                                    {isLow && !conf && <button
                                                        className="b2 whitespace-nowrap"
                                                        style={{ padding: "3px 8px", fontSize: 12, borderColor: "#F59E0B" }}
                                                        onClick={() => confirmField(k)}>
                                                        Confirmar campo
                                                    </button>}
                                                    {isLow && conf && <Status k="ok">
                                                        Confirmado
                                                    </Status>}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </dl>
                                <div className="bt px-4 py-3 flex flex-wrap items-center gap-3 sb">
                                    <button
                                        className="b1"
                                        disabled={!canSave}
                                        onClick={() => { dispatch({ type: "CALL_SAVED", pnr: "MV-0426", confirmed: low.length }); toast("Ficha guardada en MV-0426 y link de pago preparado."); }}>
                                        {saved ? <React.Fragment>
                                            <Check size={14} />
                                            Guardado en el ERP
                                        </React.Fragment> : "Guardar en el ERP"}
                                    </button>
                                    <span className="text-xs mut">
                                        {saved ? "Cena de celebración añadida al viaje." : !done ? "Disponible al terminar la llamada." : pending.length ? <React.Fragment>
                                            {"Falta confirmar: "}
                                            <span className="font-medium" style={{ color: "#B45309" }}>
                                                {pending.join(", ")}
                                            </span>
                                        </React.Fragment> : "Todo verificado. Listo para guardar."}
                                    </span>
                                </div>
                            </Section>
                        </div>
                        <div className="flex flex-col gap-5">
                            <Section title="Cliente" sub="Datos del ERP" pad={false}>
                                <div className="px-4 py-1">
                                    <KV
                                        rows={[["Ciudad", c.city], ["Origen", c.source], ["Viaja con", c.travelsWith], ["Prefiere", c.prefs], ["Asesor", s.sellers.find(x => x.id === c.seller).n]]} />
                                </div>
                            </Section>
                            <Section title="Historial" sub="Actividad de agentes con este cliente" pad={false}>
                                <ol className="dv">
                                    {history.length === 0 && <li className="px-4 py-3 text-sm mut">
                                        Sin acciones todavía.
                                    </li>}
                                    {history.map(a => <li key={a.id} className="px-4 py-2.5 text-sm">
                                        <div className="flex justify-between gap-2 text-xs">
                                            <span className="font-semibold">
                                                {agentName(a.agent)}
                                            </span>
                                            <span className="nm mut">
                                                {a.ts}
                                            </span>
                                        </div>
                                        <div className="mt-0.5">
                                            {a.summary}
                                        </div>
                                    </li>)}
                                </ol>
                            </Section>
                        </div>
                    </div>
                    <Section
                        title="Partidas de MV-0426"
                        sub="Se actualizan al guardar la ficha"
                        pad={false}>
                        <div className="overflow-x-auto scr">
                            <table className="tbl" style={{ minWidth: 560 }}>
                                <thead>
                                    <tr>
                                        <th>
                                            Proveedor
                                        </th>
                                        <th>
                                            Partida
                                        </th>
                                        <th className="r">
                                            Costo neto
                                        </th>
                                        <th className="r">
                                            Venta
                                        </th>
                                        <th className="r">
                                            Margen
                                        </th>
                                        <th>
                                            Paridad
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {trip.lineItems.map(l => <tr key={l.id} className={l.kind === "extra" ? "fi" : ""}>
                                        <td className="font-medium whitespace-nowrap">
                                            {l.supplier}
                                        </td>
                                        <td className="mut">
                                            {l.desc}
                                        </td>
                                        <td className="r tn">
                                            {fmt(l.netCost)}
                                        </td>
                                        <td className="r tn">
                                            {fmt(l.sellPrice)}
                                        </td>
                                        <td className="r tn">
                                            {l.marginPct}
                                            %
                                        </td>
                                        <td>
                                            <ParBadge p={l.rateParity} />
                                        </td>
                                    </tr>)}
                                    <tr className="sb">
                                        <td className="font-semibold">
                                            Total
                                        </td>
                                        <td />
                                        <td className="r tn">
                                            {fmt(tNet(trip))}
                                        </td>
                                        <td className="r tn font-semibold">
                                            {fmt(tTotal(trip))}
                                        </td>
                                        <td className="r tn font-semibold">
                                            {(tMargin(trip) / tTotal(trip) * 100).toFixed(1)}
                                            %
                                        </td>
                                        <td />
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </Section>
                    <Section
                        title={"Sala de supervisi\u00F3n"}
                        sub="Alerta cuando una llamada se complica"
                        pad={false}>
                        <div className="overflow-x-auto scr">
                            <table className="tbl" style={{ minWidth: 620 }}>
                                <thead>
                                    <tr>
                                        <th style={{ width: 28 }} />
                                        <th>
                                            Asesor
                                        </th>
                                        <th>
                                            Estado
                                        </th>
                                        <th>
                                            Tema
                                        </th>
                                        <th className="r">
                                            Tiempo
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {s.floor.map(f => {
                                        const n = s.sellers.find(x => x.id === f.id).n, t = f.id === "gabriela" ? sec : f.st === "call" ? f.secs + (f.resolved ? 0 : tick) : f.secs, isP = f.id === "paola", open = isP && exp;
                                        return (
                                            <React.Fragment key={f.id}>
                                                <tr
                                                    className={isP ? "cursor-pointer" : ""}
                                                    onClick={isP ? () => setExp(x => !x) : undefined}
                                                    style={f.alert ? { background: "rgba(239,68,68,.06)", boxShadow: "inset 2px 0 0 #EF4444" } : null}>
                                                    <td>
                                                        {isP && <button
                                                            aria-expanded={open}
                                                            aria-label={open ? "Contraer detalle" : "Ver causa raíz"}
                                                            onClick={e => { e.stopPropagation(); setExp(x => !x); }}
                                                            className="mut inline-flex"
                                                            style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform .3s ease-out" }}>
                                                            <ArrowRight size={14} />
                                                        </button>}
                                                    </td>
                                                    <td className="font-semibold whitespace-nowrap">
                                                        {n}
                                                    </td>
                                                    <td>
                                                        <Status
                                                            k={f.alert ? "bad" : f.resolved ? "ok" : f.st === "call" ? "act" : f.st === "wrap" ? "warn" : "ok"}>
                                                            {f.alert ? "Alerta" : f.resolved ? "Resuelta" : f.st === "call" ? "En llamada" : f.st === "wrap" ? "Post-llamada" : "Libre"}
                                                        </Status>
                                                    </td>
                                                    <td>
                                                        {f.topic}
                                                    </td>
                                                    <td className="r nm text-xs">
                                                        {f.st === "call" ? mmss(t) : "—"}
                                                    </td>
                                                </tr>
                                                {open && <tr className="fi">
                                                    <td />
                                                    <td colSpan={4} style={{ paddingTop: 4 }}>
                                                        <div className="grid gap-4 md:grid-cols-2 bd rounded-md p-4 sf">
                                                            <div>
                                                                <div className="lbl mb-1">
                                                                    Causa raíz
                                                                </div>
                                                                <p className="text-sm">
                                                                    {PAOLA_CASE.cause}
                                                                </p>
                                                                <div className="text-xs mut mt-2">
                                                                    {PAOLA_CASE.client}
                                                                    {" \u00B7 "}
                                                                    <span className="nm">
                                                                        {PAOLA_CASE.ref}
                                                                    </span>
                                                                    {" \u00B7 penalidad "}
                                                                    <span className="tn">
                                                                        {fmt(PAOLA_CASE.penalty)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <div className="lbl mb-1">
                                                                    Política y recomendación
                                                                </div>
                                                                <p className="text-sm">
                                                                    {PAOLA_CASE.policy}
                                                                </p>
                                                                <div className="mt-3">
                                                                    {f.alert ? <button
                                                                        className="b1"
                                                                        onClick={() => { dispatch({ type: "ALERT_RESOLVE", id: "paola", penalty: PAOLA_CASE.penalty, client: PAOLA_CASE.client }); toast("Exoneración aprobada y registrada en Actividad de agentes."); }}>
                                                                        <Check size={14} />
                                                                        Intervenir y aprobar exoneración
                                                                    </button> : <Status k="ok">
                                                                        Exoneración aprobada por supervisión
                                                                    </Status>}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>}
                                            </React.Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Section>
                </div>
                <aside
                    className={"cc-side sf " + (side ? "" : "off")}
                    aria-label={"Transcripci\u00F3n y copiloto"}
                    aria-hidden={!side}>
                    <div className="cc-in dv">
                        <div className="px-5 py-3 flex items-center justify-between">
                            <span className="text-sm font-semibold">
                                Transcripción en vivo
                            </span>
                            <span className="nm text-xs mut">
                                {mmss(sec)}
                            </span>
                        </div>
                        <div ref={trRef} className="overflow-y-auto scr dv" style={{ height: 320 }}>
                            {i === 0 && <p className="px-5 py-4 text-sm mut">
                                Pulsa Reproducir: la transcripción aparece línea por línea.
                            </p>}
                            {lines.map((l, k) => <div key={k} className="fi px-5 py-2 text-sm">
                                <div className={"text-xs font-semibold " + (l.w === "ag" ? "ink" : "mut")}>
                                    {l.w === "ag" ? "Asesora" : "Cliente"}
                                </div>
                                {hl(l)}
                            </div>)}
                        </div>
                        <div className="px-5 py-4">
                            <div className="lbl mb-2">
                                Sugerencia en vivo
                            </div>
                            {tip && !done ? <div className="fi pl-3" style={{ borderLeft: "2px solid " + SEM.act }}>
                                <div className="text-sm font-semibold">
                                    {tip.tip[0]}
                                </div>
                                <p className="text-sm mut mt-0.5">
                                    {tip.tip[1]}
                                </p>
                            </div> : <p className="text-sm mut">
                                {done ? "Llamada finalizada." : "Sin sugerencias todavía."}
                            </p>}
                        </div>
                        <div className="px-5 py-4">
                            <div className="flex justify-between items-center mb-2">
                                <span className="lbl">
                                    Ánimo del cliente
                                </span>
                                <Status k={sc}>
                                    {last < -0.2 ? "Dudando" : last > 0.5 ? "Entusiasmado" : last > 0.15 ? "Interesado" : "Neutral"}
                                </Status>
                            </div>
                            <svg
                                viewBox="0 0 300 64"
                                width="100%"
                                height="64"
                                preserveAspectRatio="none"
                                aria-label={"\u00C1nimo del cliente durante la llamada"}>
                                <line
                                    x1="0"
                                    y1="32"
                                    x2="300"
                                    y2="32"
                                    stroke="#D2D2C8"
                                    strokeDasharray="3 4"
                                    vectorEffect="non-scaling-stroke" />
                                <polyline
                                    points={pts}
                                    fill="none"
                                    stroke={SEM[sc]}
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                    vectorEffect="non-scaling-stroke" />
                            </svg>
                        </div>
                        <div className="px-5 py-4">
                            <div className="lbl mb-2">
                                Guion y cumplimiento
                            </div>
                            <ul className="flex flex-col gap-1.5 text-sm">
                                {CHK.map(([k, t]) => <li
                                    key={k}
                                    className={"flex items-center gap-2 " + (chk.has(k) ? "ink" : "mut")}>
                                    <span
                                        className="flex items-center justify-center rounded-full"
                                        style={{ width: 16, height: 16, border: "1px solid " + (chk.has(k) ? SEM.ok : "#D2D2C8"), background: chk.has(k) ? SEM.ok : "transparent" }}>
                                        {chk.has(k) && <Check size={11} color="#fff" strokeWidth={3} />}
                                    </span>
                                    {t}
                                </li>)}
                            </ul>
                        </div>
                        {done && <div className="px-5 py-4 fi">
                            <div className="lbl mb-2">
                                Resumen al colgar
                            </div>
                            <p className="text-sm">
                                Roberto quiere el crucero por el Caribe de octubre de 2027 por el cumpleaños 60 de su esposa. Objetó el precio; aceptó al ver lo incluido y el pago en 12 cuotas. Pidió cena de celebración a bordo.
                            </p>
                        </div>}
                    </div>
                </aside>
            </div>
        </div>
    );
}
/* ================= COMISIONES ================= */
const CONFIRMED = ["deposited", "ticketed", "in_travel"];
function ComisionesView() {
    const { state: s, dispatch, toast, openExp } = useStore();
    const [selId, setSelId] = useState("gabriela");
    const [doneA, setDoneA] = useState({});
    const [simN, setSimN] = useState(0);
    const conf = t => CONFIRMED.includes(t.status);
    const iaTrips = s.trips.filter(t => t.channel === "ia" && conf(t));
    const rows = [...s.sellers.map(x => { const ts = s.trips.filter(t => t.seller === x.id); return { ...x, ts, cob: x.com + Math.round(sum(ts.filter(conf), t => paidOf(s, t.pnr)) * COMM), proj: Math.round(sum(ts.filter(t => isQuote(t.status)), tTotal) * COMM), risk: Math.round(sum(ts.filter(conf), t => balOf(s, t)) * COMM) }; }),
        { id: "ia", n: "Canal IA · concierge", bot: true, ventas: 38600 + sum(iaTrips, tTotal), meta: 60000, com: 0, cob: 0, proj: 0, risk: 0, ts: iaTrips }]
        .sort((a, b) => b.cob - a.cob || b.ventas - a.ventas);
    const people = rows.filter(r => !r.bot);
    const active = s.trips.filter(t => t.lineItems.length && t.status !== "lead");
    const mAvg = sum(active, tMargin) / Math.max(1, sum(active, tTotal)) * 100;
    const me = rows.find(r => r.id === selId), pos = people.indexOf(me) + 1, up = people[pos - 2];
    const open = [...me.ts.filter(t => isQuote(t.status))].sort((a, b) => tTotal(b) - tTotal(a));
    const comOf = t => Math.round(tTotal(t) * COMM);
    const n = Math.min(simN, open.length), picked = open.slice(0, n), extra = sum(picked, comOf);
    const simPos = people.map(r => r.id === me.id ? { ...r, cob: r.cob + extra, proj: r.proj - extra } : r).sort((a, b) => (b.cob) - (a.cob)).findIndex(r => r.id === me.id) + 1;
    useEffect(() => { setSimN(0); }, [selId]);
    const coach = me.bot ? [] : me.ts.flatMap(t => {
        const c = clientOf(s, t.clientId), bal = balOf(s, t), a = [];
        if (t.status === "lead")
            a.push([`Llamar a ${c.name} (${c.prize}) por ${DEST[t.destKey].n}`, `Cotizar ${t.pnr}`, 0, t, c]);
        if (isQuote(t.status))
            a.push([`Cerrar ${t.pnr} de ${c.name}${t.status === "held" ? " antes de que venza el bloqueo" : ""}`, "Comisión al confirmar", Math.round(tTotal(t) * COMM), t, c]);
        if (conf(t) && bal > 0)
            a.push([`Cobrar saldo de ${fmt(bal)} en ${t.pnr}`, "Comisión por reclamar", bal * COMM, t, c]);
        return a;
    }).sort((a, b) => b[2] - a[2]);
    return (
        <div>
            <ViewHead
                today="Tablero de ganancias"
                next={"Comisi\u00F3n cobrada, proyectada y en riesgo, por viaje"}
                title="Comisiones que se explican viaje por viaje"
                lead={`Comisión del ${COMM * 100}% sobre la venta. Cobrada: lo pagado en viajes confirmados más lo ya liquidado en el mes. Proyectada: viajes cotizados o bloqueados. En riesgo: saldos por cobrar de viajes confirmados.`} />
            <MetricStrip
                items={[{ n: sum(people, r => r.cob), f: fmt, l: "Comisiones cobradas" }, { n: sum(people, r => r.proj), f: fmt, l: "Proyectadas (cotizado/bloqueado)" }, { n: sum(people, r => r.risk), f: fmt, l: "En riesgo / por reclamar" }, { n: mAvg, f: pct1, l: "Margen neto promedio" }]} />
            <div className="g2">
                <div className="p-6">
                    <div className="sf bd rounded-lg overflow-x-auto scr">
                        <table className="tbl tcompact" style={{ minWidth: 640 }}>
                            <thead>
                                <tr>
                                    <th style={{ width: 36 }}>
                                        #
                                    </th>
                                    <th>
                                        Asesor
                                    </th>
                                    <th style={{ width: 130 }}>
                                        Meta del mes
                                    </th>
                                    <th className="r">
                                        Cobrada
                                    </th>
                                    <th className="r">
                                        Proyectada
                                    </th>
                                    <th className="r">
                                        En riesgo
                                    </th>
                                    <th className="r">
                                        Viajes
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map(r => {
                                    const pct = Math.round(r.ventas / r.meta * 100), rk = r.bot ? null : people.indexOf(r) + 1;
                                    return (
                                        <tr
                                            key={r.id}
                                            className={"cursor-pointer " + (r.id === selId ? "sb" : "hv")}
                                            onClick={() => setSelId(r.id)}
                                            aria-selected={r.id === selId}>
                                            <td className="tn text-xs mut">
                                                {rk || "—"}
                                            </td>
                                            <td className="font-semibold">
                                                {r.n}
                                                {r.bot && <div className="text-xs mut font-normal" style={{ maxWidth: 220 }}>
                                                    Sin comisión: la venta se asigna al asesor que da seguimiento
                                                </div>}
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <Bar pct={pct} color={pct >= 100 ? SEM.ok : "#14140F"} />
                                                    <span className="tn text-xs mut" style={{ width: 34 }}>
                                                        {pct}
                                                        %
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="r tn">
                                                {r.bot ? "—" : <AN v={r.cob} f={fmt} />}
                                            </td>
                                            <td className="r tn">
                                                {r.proj ? <AN v={r.proj} f={fmt} /> : "—"}
                                            </td>
                                            <td className="r tn" style={{ color: r.risk ? "#B45309" : undefined }}>
                                                {r.risk ? fmt(r.risk) : "—"}
                                            </td>
                                            <td className="r tn" style={{ paddingRight: 16 }}>
                                                {r.ts.length}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
                <aside className="sf dv">
                    <div className="px-5 py-4">
                        <div className="lbl">
                            {me.bot ? "Canal sin comisión" : <React.Fragment>
                                {"Puesto "}
                                <span className="tn">
                                    {pos}
                                </span>
                                {" de "}
                                <span className="tn">
                                    {people.length}
                                </span>
                                {up ? <React.Fragment>
                                    {" \u00B7 a "}
                                    <span className="tn">
                                        {fmt(up.cob - me.cob)}
                                    </span>
                                    {" del puesto "}
                                    <span className="tn">
                                        {pos - 1}
                                    </span>
                                </React.Fragment> : " · lidera el mes"}
                            </React.Fragment>}
                        </div>
                        <div className="ed text-2xl mt-1">
                            {me.n}
                        </div>
                        {!me.bot && <div className="grid grid-cols-3 mt-3 bd rounded-md">
                            {[["Cobrada", me.cob], ["Proyectada", me.proj], ["En riesgo", me.risk]].map(([l, v], k) => <div key={l} className={"px-3 py-2 " + (k ? "bl" : "")}>
                                <div className="text-xs mut">
                                    {l}
                                </div>
                                <div className="text-lg font-semibold">
                                    <AN v={v} f={fmt} />
                                </div>
                            </div>)}
                        </div>}
                    </div>
                    {!me.bot && <div className="px-5 py-4">
                        <div className="flex justify-between items-baseline">
                            <span className="lbl">
                                ¿Y si cierro más?
                            </span>
                            <span className="text-xs mut">
                                <span className="tn">
                                    {n}
                                </span>
                                {" de "}
                                <span className="tn">
                                    {open.length}
                                </span>
                                {" cotizaciones"}
                            </span>
                        </div>
                        {open.length === 0 ? <p className="text-sm mut mt-2">
                            Sin viajes cotizados o bloqueados asignados.
                        </p> : <React.Fragment>
                            <input
                                type="range"
                                min="0"
                                max={open.length}
                                value={n}
                                onChange={e => setSimN(+e.target.value)}
                                className="w-full mt-2"
                                style={{ accentColor: "#14140F" }}
                                aria-label="Cotizaciones que cierras" />
                            <ul className="mt-2 bd rounded-md dv text-sm">
                                {open.map((t, k) => { const on = k < n; return (
                                    <li
                                        key={t.pnr}
                                        className={"px-3 py-2 flex items-center justify-between gap-2 " + (on ? "sb" : "")}>
                                        <span className="flex items-center gap-2">
                                            <span
                                                className="flex items-center justify-center rounded"
                                                style={{ width: 16, height: 16, border: "1px solid " + (on ? "#14140F" : "#D2D2C8"), background: on ? "#14140F" : "#FFFFFF" }}>
                                                {on && <Check size={11} color="#FAFAF5" strokeWidth={3} />}
                                            </span>
                                            <span className="nm">
                                                {t.pnr}
                                            </span>
                                            <span className="mut">
                                                {clientOf(s, t.clientId).name}
                                            </span>
                                        </span>
                                        <span className="flex items-center gap-3 shrink-0">
                                            <TripStatus st={t.status} />
                                            <span className="tn text-right" style={{ minWidth: 52 }}>
                                                +
                                                {fmt(comOf(t))}
                                            </span>
                                        </span>
                                    </li>
                                ); })}
                            </ul>
                            <p className="text-sm mt-2">
                                {n ? <React.Fragment>
                                    {"Cerrando "}
                                    {picked.map(t => t.pnr).join(", ")}
                                    {" cobras "}
                                    <span className="tn font-semibold">
                                        {fmt(extra)}
                                    </span>
                                    {" m\u00E1s"}
                                    {picked.length > 1 ? <span className="mut">
                                        {" ("}
                                        {picked.map(t => fmt(comOf(t))).join(" + ")}
                                        )
                                    </span> : null}
                                    {" y quedas en el puesto "}
                                    <span className="tn font-semibold">
                                        {simPos}
                                    </span>
                                    {" por comisi\u00F3n cobrada."}
                                </React.Fragment> : "Mueve el control para cerrar cotizaciones, de mayor a menor valor."}
                            </p>
                        </React.Fragment>}
                    </div>}
                    <div>
                        <div className="px-5 pt-4 pb-2 lbl">
                            Acciones sugeridas desde sus viajes
                        </div>
                        <ul className="dv bt">
                            {coach.length === 0 && <li className="px-5 py-3 text-sm mut">
                                Sin acciones abiertas.
                            </li>}
                            {coach.map(a => { const key = me.id + a[0], d = doneA[key]; return (
                                <li
                                    key={key}
                                    className="px-5 py-3 flex gap-3 items-start"
                                    style={{ opacity: d ? 0.5 : 1 }}>
                                    <div className="flex-1 text-sm">
                                        <button className="text-left" onClick={() => openExp(a[4].id)}>
                                            {a[0]}
                                        </button>
                                        <div className="text-xs mut">
                                            {a[1]}
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1.5">
                                        {a[2] > 0 && <span className="tn text-sm" style={{ color: "#047857" }}>
                                            +
                                            {fmt(a[2])}
                                        </span>}
                                        <button
                                            className={d ? "b2" : "b1"}
                                            disabled={!!d}
                                            onClick={() => { setDoneA(x => ({ ...x, [key]: 1 })); dispatch({ type: "AUDIT", agent: "rewards", kind: "write", hitl: "prepared", summary: `Acción preparada para ${me.n}: ${a[0]}`, clientId: a[4].id }); toast("Acción preparada y registrada en Actividad de agentes."); }}
                                            style={{ padding: "5px 10px", fontSize: 12 }}>
                                            {d ? "Preparada" : "Preparar"}
                                        </button>
                                    </div>
                                </li>
                            ); })}
                        </ul>
                    </div>
                </aside>
            </div>
        </div>
    );
}
/* ================= PAGOS ================= */
const TODAY = "2026-12-01";
const dayIdx = iso => Math.round((new Date(iso + "T12:00:00") - new Date(TODAY + "T12:00:00")) / 864e5);
function cashflow(s) {
    const days = Array.from({ length: 14 }, (_, d) => ({ d, inn: 0, out: 0, items: [] }));
    s.bankTransactions.filter(t => t.status === "auto" && (t.date === "Hoy" || t.date === "01 dic" || t.settledToday)).forEach(t => { days[0].inn += t.gross || t.amount; days[0].items.push("+ " + t.ref); });
    s.trips.forEach(t => {
        if (!["deposited", "ticketed", "in_travel"].includes(t.status) || !t.departs)
            return;
        const dep = dayIdx(t.departs), bal = balOf(s, t), due = dep - 30;
        if (bal > 0 && due >= 0 && due < 14) {
            days[due].inn += bal;
            days[due].items.push("+ saldo " + t.pnr);
        }
        if (t.status === "in_travel" || (dep >= 0 && dep < 21)) {
            const when = t.status === "in_travel" ? 3 : Math.max(1, Math.min(13, dep - 7)), amt = sum(t.lineItems.filter(l => l.kind !== "vuelo"), l => l.netCost);
            if (amt) {
                days[when].out += amt;
                days[when].items.push("− proveedores " + t.pnr);
            }
        }
    });
    let pos = s.treasury.opening;
    days.forEach(x => { pos += x.inn - x.out; x.pos = pos; });
    return days;
}
function CashChart({ s }) {
    const days = cashflow(s), mx = Math.max(1, ...days.map(x => Math.max(x.inn, x.out))), low = days.reduce((a, x) => x.pos < a.pos ? x : a, days[0]);
    const lbl = d => { const x = new Date(new Date(TODAY + "T12:00:00").getTime() + d * 864e5); return x.getDate(); };
    return (
        <div>
            <div className="flex items-baseline justify-between gap-2">
                <span className="lbl">
                    Liquidez a 14 días
                </span>
                <span className="text-xs mut">
                    {"Caja hoy "}
                    <span className="tn ink">
                        {fmt(s.treasury.opening)}
                    </span>
                </span>
            </div>
            <div className="flex items-end gap-1 mt-3" style={{ height: 120 }}>
                {days.map(x => {
                    const neg = x.pos < 0;
                    return (
                        <div
                            key={x.d}
                            className="flex-1 flex items-end gap-px h-full"
                            title={`${lbl(x.d)} dic · entra ${fmt(x.inn)} · sale ${fmt(x.out)} · saldo ${fmt(x.pos)}${x.items.length ? " · " + x.items.join(", ") : ""}`}>
                            <div
                                className="flex-1"
                                style={{ height: Math.max(x.inn ? 2 : 0, x.inn / mx * 100) + "%", background: "#14140F", transition: "height .38s cubic-bezier(.22,1,.36,1)" }} />
                            <div
                                className="flex-1"
                                style={{ height: Math.max(x.out ? 2 : 0, x.out / mx * 100) + "%", background: neg ? SEM.bad : "#B4B4AA", transition: "height .38s cubic-bezier(.22,1,.36,1), background-color .38s cubic-bezier(.22,1,.36,1)" }} />
                        </div>
                    );
                })}
            </div>
            <div className="flex gap-1 mt-1">
                {days.map(x => <div key={x.d} className="flex-1 text-center">
                    <div
                        className="mx-auto rounded-full"
                        style={{ width: 6, height: 6, background: x.pos < 0 ? SEM.bad : SEM.ok, transition: "background-color .38s cubic-bezier(.22,1,.36,1)" }} />
                </div>)}
            </div>
            <div className="flex justify-between tn text-xs mut mt-1 bt pt-1">
                <span>
                    {lbl(0)}
                    {" dic"}
                </span>
                <span>
                    {lbl(7)}
                    {" dic"}
                </span>
                <span>
                    {lbl(13)}
                    {" dic"}
                </span>
            </div>
            <div className="flex flex-wrap gap-3 text-xs mut mt-2">
                <span className="flex items-center gap-1.5">
                    <Dot k="#14140F" />
                    Entradas
                </span>
                <span className="flex items-center gap-1.5">
                    <Dot k="#B4B4AA" />
                    Pagos a proveedores
                </span>
                <span className="flex items-center gap-1.5">
                    <Dot k="bad" />
                    Saldo negativo
                </span>
            </div>
            <div className="mt-3 text-sm">
                {low.pos < 0 ? <Status k="bad">
                    {"Saldo m\u00EDnimo "}
                    <AN v={low.pos} f={fmt} />
                    {" el "}
                    {lbl(low.d)}
                    {" dic"}
                </Status> : <Status k="ok">
                    {"Saldo m\u00EDnimo "}
                    <AN v={low.pos} f={fmt} />
                    {" el "}
                    {lbl(low.d)}
                    {" dic"}
                </Status>}
            </div>
        </div>
    );
}
function PagosView() {
    const { state: s, dispatch, toast, openExp } = useStore();
    const [f, setF] = useState("all");
    const [busyId, setBusyId] = useState(null);
    const payPnr = s.ui.payPnr;
    const tx = s.bankTransactions, auto = tx.filter(t => t.status === "auto"), sug = tx.filter(t => t.status === "sug"), none = tx.filter(t => t.status === "none");
    async function investigate(t) {
        setBusyId(t.id);
        await sleep(900);
        const target = s.trips.find(x => isQuote(x.status) && Math.round(tTotal(x) * 0.3) === Math.round(t.amount));
        if (target)
            dispatch({ type: "TX_SUGGEST", id: t.id, pnr: target.pnr, conf: 88, why: `Es exactamente el 30% de ${target.pnr} (${clientOf(s, target.clientId).name}); link de pago enviado tras la llamada` });
        else
            dispatch({ type: "TX_SUGGEST", id: t.id, pnr: null, conf: 0, why: "Sin coincidencia con viajes abiertos; comprobante pedido al banco" });
        setBusyId(null);
        toast(target ? "Coincidencia encontrada. Revisa y aprueba." : "Sin coincidencia: se pidió el comprobante al banco.");
    }
    const fees = sum(tx.filter(t => t.fee && t.status === "auto"), t => t.fee);
    const sriPend = auto.filter(t => t.sriStatus === "pendiente").length;
    const cobrar = s.trips.filter(t => ["deposited", "ticketed", "in_travel"].includes(t.status) && balOf(s, t) > 0);
    const alerts = [
        ...tx.filter(t => t.flag === "duplicate" && t.status === "sug").map(t => ["bad", "Posible pago duplicado", `${t.ref}: mismo pagador y monto con 4 min de diferencia en ${t.pnr}.`]),
        ...tx.filter(t => t.flag === "retention" && t.status === "sug").map(t => ["warn", "Retención pendiente", `${clientOf(s, tripOf(s, t.pnr).clientId).name} retuvo ${fmt(t.retention)}; falta el comprobante para el SRI.`]),
        ...tx.filter(t => t.flag === "fee" && t.status === "sug").map(t => ["warn", "Diferencia por comisión Datafast", `${t.ref} llegó ${fmt2(t.fee)} por debajo de la cuota (4,2%).`]),
        ...s.trips.filter(t => t.lineItems.some(l => l.rateParity === "higher")).map(t => ["warn", "Tarifa sobre mercado", `${t.pnr}: ${t.lineItems.find(l => l.rateParity === "higher").supplier} está más caro que en portales públicos.`]),
    ];
    const sm = { padding: "3px 8px", fontSize: 12 };
    return (
        <div>
            <ViewHead
                today="Pagos integrados con bancos"
                next={"Conciliaci\u00F3n y SRI con aprobaci\u00F3n humana"}
                title="Bancos, viajes y SRI conciliados en un solo lugar"
                lead={"Aprobar un movimiento actualiza el saldo del viaje, la conciliaci\u00F3n y la liquidez proyectada. Las facturas SRI se emiten desde las filas conciliadas."} />
            <MetricStrip
                items={[{ n: auto.length / tx.length * 100, f: pct0, l: "Conciliado" }, { n: sug.length, l: "Por aprobar" }, { n: none.length, l: "Sin identificar" }, { n: sriPend, l: "Por facturar al SRI" }, { n: fees, f: fmt2, l: "Comisiones Datafast" }]} />
            <div className="p-6 flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-2">
                    <div className="seg" role="group" aria-label="Filtro">
                        <SegPill />
                        {[["all", "Todos"], ["sug", "Por aprobar"], ["none", "Sin identificar"], ["auto", "Conciliados"], ["rejected", "Rechazados"]].map(([k, l]) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>
                            {l}
                        </button>)}
                    </div>
                    {payPnr && <button
                        className="b2"
                        style={{ padding: "4px 10px", fontSize: 12 }}
                        onClick={() => dispatch({ type: "UI", ui: { payPnr: null } })}
                        aria-label="Quitar filtro de viaje">
                        {"Viaje "}
                        <span className="nm">
                            {payPnr}
                        </span>
                        <X size={12} />
                    </button>}
                </div>
                <div className="sf bd rounded-lg overflow-x-auto scr w-full">
                    <table className="tbl" style={{ minWidth: 880 }}>
                        <thead>
                            <tr>
                                <th>
                                    Banco · referencia
                                </th>
                                <th>
                                    Pagador
                                </th>
                                <th className="r">
                                    Monto
                                </th>
                                <th>
                                    Viaje y motivo
                                </th>
                                <th>
                                    SRI
                                </th>
                                <th className="min-w-[170px]" style={{ minWidth: 170 }}>
                                    Estado
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {tx.filter(t => (f === "all" || t.status === f) && (!payPnr || t.pnr === payPnr)).map(t => {
                                const tr = t.pnr && tripOf(s, t.pnr), c = tr && clientOf(s, tr.clientId);
                                return (
                                    <tr key={t.id}>
                                        <td className="whitespace-nowrap">
                                            {t.bank}
                                            <div className="text-xs mut">
                                                <span className="nm">
                                                    {t.ref}
                                                </span>
                                                {" \u00B7 "}
                                                <span className="tn">
                                                    {t.date}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="text-xs" style={{ maxWidth: 150 }}>
                                            {t.payer}
                                        </td>
                                        <td className="r tn font-medium whitespace-nowrap">
                                            {money(t.amount)}
                                            {t.gross && <div className="text-xs mut font-normal">
                                                {"bruto "}
                                                {fmt(t.gross)}
                                            </div>}
                                        </td>
                                        <td style={{ minWidth: 220 }}>
                                            {tr ? <button className="text-left" onClick={() => openExp(c.id)}>
                                                <span className="nm">
                                                    {t.pnr}
                                                </span>
                                                {" \u00B7 "}
                                                <span className="font-medium">
                                                    {c.name}
                                                </span>
                                                <div className="text-xs mut">
                                                    {"Saldo del viaje "}
                                                    <span className="tn">
                                                        {fmt(balOf(s, tr))}
                                                    </span>
                                                </div>
                                            </button> : <span className="mut">
                                                —
                                            </span>}
                                            <div className="text-xs mut mt-0.5">
                                                {t.why}
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap">
                                            {t.sriStatus === "facturado" ? <Status k="ok">
                                                Facturado
                                            </Status> : <React.Fragment>
                                                <Status k="off">
                                                    Pendiente
                                                </Status>
                                                {t.status === "auto" && <div className="mt-1.5">
                                                    <button
                                                        className="b2 whitespace-nowrap"
                                                        style={sm}
                                                        onClick={() => { dispatch({ type: "TX_INVOICE", id: t.id }); toast(`Factura SRI emitida para ${t.ref}.`); }}>
                                                        Emitir SRI
                                                    </button>
                                                </div>}
                                            </React.Fragment>}
                                        </td>
                                        <td className="min-w-[170px] whitespace-nowrap" style={{ minWidth: 170 }}>
                                            {t.status === "auto" ? <React.Fragment>
                                                <Status k="ok">
                                                    Conciliado
                                                </Status>
                                                <div className="tn text-xs mut">
                                                    {t.conf}
                                                    % confianza
                                                </div>
                                            </React.Fragment>
                                                : t.status === "rejected" ? <Status k="bad">
                                                Rechazado
                                            </Status>
                                                    : t.status === "sug" ? <React.Fragment>
                                                <Status k="warn">
                                                    {"Sugerencia "}
                                                    <span className="tn">
                                                        {t.conf}
                                                        %
                                                    </span>
                                                </Status>
                                                <div className="flex flex-nowrap gap-1 mt-1.5">
                                                    <button
                                                        className="b1 whitespace-nowrap"
                                                        style={{ ...sm, gap: 4 }}
                                                        onClick={() => { dispatch({ type: "TX_APPROVE", id: t.id }); toast(`Aprobado: saldo de ${t.pnr} y liquidez actualizados.`); }}>
                                                        <Check size={12} />
                                                        Aprobar
                                                    </button>
                                                    <button
                                                        className="b2"
                                                        style={{ padding: "3px 7px", fontSize: 12 }}
                                                        aria-label={"Rechazar " + t.ref}
                                                        title="Rechazar"
                                                        onClick={() => { dispatch({ type: "TX_REJECT", id: t.id }); toast("Movimiento rechazado.", "info"); }}>
                                                        <X size={12} />
                                                    </button>
                                                </div>
                                            </React.Fragment>
                                                        : <React.Fragment>
                                                <Status k="bad">
                                                    Sin identificar
                                                </Status>
                                                <div className="mt-1.5">
                                                    <button
                                                        className="b2 whitespace-nowrap"
                                                        style={sm}
                                                        disabled={busyId === t.id || t.investigated}
                                                        onClick={() => investigate(t)}>
                                                        <Search size={12} />
                                                        {busyId === t.id ? "Investigando…" : t.investigated ? "Investigado" : "Investigar"}
                                                    </button>
                                                </div>
                                            </React.Fragment>}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <div className="grid gap-5 lg:grid-cols-3">
                    <div className="sf bd rounded-lg px-5 py-4">
                        <CashChart s={s} />
                    </div>
                    <div className="sf bd rounded-lg overflow-hidden">
                        <div className="px-5 pt-4 pb-2 lbl">
                            Saldos por cobrar
                        </div>
                        <ul className="dv bt">
                            {cobrar.length === 0 && <li className="px-5 py-3 text-sm mut">
                                Todo cobrado.
                            </li>}
                            {cobrar.map(t => { const tot = tTotal(t), p = paidOf(s, t.pnr); return (
                                <li key={t.pnr} className="px-5 py-3 text-sm">
                                    <div className="flex justify-between gap-2">
                                        <span>
                                            <span className="nm">
                                                {t.pnr}
                                            </span>
                                            {" "}
                                            <span className="mut">
                                                {"\u00B7 "}
                                                {clientOf(s, t.clientId).name}
                                            </span>
                                        </span>
                                        <span className="font-medium">
                                            <AN v={tot - p} f={fmt} />
                                        </span>
                                    </div>
                                    <div className="mt-1.5">
                                        <Bar pct={p / tot * 100} color={SEM.ok} />
                                    </div>
                                    <div className="text-xs mut mt-1">
                                        <span className="tn">
                                            {Math.round(p / tot * 100)}
                                            %
                                        </span>
                                        {" pagado"}
                                        {t.departs ? <React.Fragment>
                                            {" \u00B7 sale el "}
                                            <span className="tn">
                                                {dShort(t.departs)}
                                            </span>
                                        </React.Fragment> : null}
                                    </div>
                                </li>
                            ); })}
                        </ul>
                    </div>
                    <div className="sf bd rounded-lg overflow-hidden">
                        <div className="px-5 pt-4 pb-2 lbl">
                            Lo que el agente detectó
                        </div>
                        <ul className="dv bt text-sm">
                            {alerts.length === 0 && <li className="px-5 py-3 mut">
                                Sin alertas.
                            </li>}
                            {alerts.map((a, k) => <li key={k} className="px-5 py-3 flex gap-2.5">
                                <span className="pt-1.5">
                                    <Dot k={a[0]} />
                                </span>
                                <div>
                                    <div className="font-semibold">
                                        {a[1]}
                                    </div>
                                    <div className="mut">
                                        {a[2]}
                                    </div>
                                </div>
                            </li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
/* ================= PARIDAD ================= */
function parityRow(it) {
    const mv = it.tot, p = it.h.parity, r10 = x => Math.round(x / 10) * 10;
    const gds = r10(mv * 1.035), ota = r10(mv * (p === "undercut" ? 1.06 : p === "higher" ? 0.965 : 1.005));
    const cancel = it.h.st >= 5 ? 30 : 14;
    return { mv, gds, ota, cancel };
}
/* ================= EXPLORAR Y COTIZAR (viajero) ================= */
const EXPLORE = {
    cancun: { season: "Diciembre a abril", months: [11, 0, 1, 2, 3], clima: "28 °C · seco y soleado", dias: "6 a 8 noches", noches: 7, mes: "Febrero", scene: "resort", blurb: "Playas de arena blanca y hoteles todo incluido, con vuelo directo de 5 h 30.", lab: [-10, 4, "end"] },
    crucero: { season: "Noviembre a abril", months: [10, 11, 0, 1, 2, 3], clima: "27 °C · mar en calma", dias: "7 a 8 noches", noches: 8, mes: "Febrero", scene: "crucero", blurb: "Salida desde Miami con escalas en Bahamas y Cozumel; un solo equipaje para toda la semana.", lab: [10, -6, "start"] },
    puntacana: { season: "Diciembre a abril", months: [11, 0, 1, 2, 3], clima: "27 °C · brisa del Atlántico", dias: "5 a 7 noches", noches: 6, mes: "Marzo", scene: "resort", blurb: "Resorts frente al mar, ideales para familias y parejas.", lab: [10, 4, "start"] },
    galapagos: { season: "Diciembre a mayo · agua más cálida", months: [11, 0, 1, 2, 3, 4], clima: "26 °C", dias: "4 a 7 noches", noches: 5, mes: "Marzo", scene: "galapagos", blurb: "Fauna única a 2 h 30 de Quito, en yate de expedición o en hotel boutique.", lab: [-10, 4, "end"] },
    madrid: { season: "Abril a junio y septiembre a octubre", months: [3, 4, 5, 8, 9], clima: "21 °C", dias: "6 a 9 noches", noches: 7, mes: "Mayo", scene: null, blurb: "Vuelo directo desde Quito; museos, tapas y escapadas a Toledo y Segovia.", lab: [10, 4, "start"] },
    dubai: { season: "Noviembre a marzo", months: [10, 11, 0, 1, 2], clima: "26 °C · seco", dias: "5 a 7 noches", noches: 6, mes: "Noviembre", scene: null, blurb: "Desierto, rascacielos y playas privadas, con una escala.", lab: [-10, 4, "end"] },
};
const EXKEYS = Object.keys(EXPLORE);
const STYLES = [["boutique", "Boutique"], ["familiar", "Familiar"], ["todo", "Todo incluido"]];
const SCENES = { crucero: { n: "Crucero Caribe", dest: "crucero" }, galapagos: { n: "Galápagos", dest: "galapagos" }, resort: { n: "Resort", dest: "cancun" } };
const PROFILES = [
    { id: "sofia", n: "Sofía Guerrero", f: { ad: 2, ni: 0, style: "boutique" }, why: "prefiere hoteles boutique y vuelos de mañana" },
    { id: "cordero", n: "Familia Cordero", f: { ad: 2, ni: 2, style: "familiar" }, why: "viaja con 2 niños y busca todo resuelto" },
    { id: null, n: "Invitado", f: { ad: 2, ni: 0, style: "todo" }, why: "es su primera visita" },
];
const QUICK = ["Crucero Caribe en febrero para 2", "Galápagos en yate boutique", "Playa todo incluido con niños en julio", "Madrid en mayo, máximo $4.000 por persona"];
function styleHotel(k, st, hint) {
    const hs = DEST[k].hot, find = re => hs.findIndex(h => re.test(h[0] + " " + h[3]));
    if (hint) {
        const i = find(hint);
        if (i >= 0)
            return i;
    }
    const i = st === "boutique" ? find(/boutique|villa|ryokan|suite/i) : st === "familiar" ? find(/niños|familiar|familia|parque|cocina/i) : find(/todo incluido/i);
    return i >= 0 ? i : st === "boutique" ? 2 : st === "familiar" ? 0 : 1;
}
function explorePkg(k, F, h) {
    const E = EXPLORE[k], pax = F.ad + F.ni;
    const r = searchTrip({ dest: k, mes: F.mes || E.mes, ad: F.ad, ni: F.ni, noches: E.noches });
    const hi = h === undefined ? styleHotel(k, F.style, F.hint) : h, fi = r.d.directo ? 1 : 2;
    const items = buildItems(r, { f: fi, h: hi }), tot = sum(items, l => l.sellPrice);
    const par = parityRow({ tot, h: r.hotels[hi] });
    const mi = MESES.findIndex(m => m.toLowerCase() === r.mes.toLowerCase());
    return { id: k + "-" + hi, k, h: hi, f: fi, r, items, tot, pp: Math.round(tot / pax), hotel: r.hotels[hi], flight: r.flights[fi], par, inSeason: E.months.includes(mi), over: F.max ? Math.round(tot / pax) > F.max : false };
}
function parseExplore(text, base) {
    const q = parseQuery(text), F = { ...base, dest: null, hint: null, tag: null };
    if (/crucero/i.test(text))
        F.dest = "crucero";
    else if (q.dest && EXPLORE[q.dest])
        F.dest = q.dest;
    else if (/madrid|españa|espana/i.test(text))
        F.dest = "madrid";
    if (q.mes)
        F.mes = q.mes;
    if (q.ad)
        F.ad = q.ad;
    else if (/para (\d)/i.test(text))
        F.ad = +text.match(/para (\d)/i)[1];
    if (q.ni)
        F.ni = q.ni;
    else if (/niñ/i.test(text))
        F.ni = 2;
    if (/todo incluido/i.test(text))
        F.style = "todo";
    else if (/boutique/i.test(text))
        F.style = "boutique";
    else if (/niñ|famil/i.test(text))
        F.style = "familiar";
    if (/yate/i.test(text))
        F.hint = /yate/i;
    if (!F.dest && q.tag)
        F.tag = q.tag;
    const pp = text.match(/m[aá]ximo\s*\$?\s?(\d{1,2})[.,]?(\d{3})/i);
    if (pp)
        F.max = +(pp[1] + pp[2]);
    else if (q.max)
        F.max = Math.round(q.max / Math.max(1, F.ad + F.ni));
    return F;
}
function useArmar() {
    const { state: s, dispatch, go, toast } = useStore();
    return (o, F, profileId, extras = []) => {
        let cid = profileId;
        if (!cid) {
            cid = "invitado";
            if (!clientOf(s, cid))
                dispatch({ type: "CLIENT_ADD", client: { id: cid, name: "Viajero invitado", city: "Quito", kind: "web", points: 0, since: 2026, prefs: (STYLES.find(x => x[0] === F.style) || STYLES[0])[1], travelsWith: F.ni ? `${F.ad} adultos y ${F.ni} niños` : `${F.ad} adultos`, history: [], seller: "andres", source: "Explorar y Cotizar" } });
        }
        const ex = s.trips.find(t => t.clientId === cid && isQuote(t.status) && t.destKey === o.k) || s.trips.find(t => t.clientId === cid && t.status === "lead");
        const pnr = ex ? ex.pnr : nextPnr(s), mi = MESES.findIndex(m => m.toLowerCase() === o.r.mes.toLowerCase());
        const base = o.items.filter(l => l.kind !== "extra");
        dispatch({ type: "QUOTE_UPSERT", pnr, clientId: cid, destKey: o.k, pax: F.ad + F.ni, departs: `2027-${pad(mi + 1)}-12`, items: base.concat(extras), via: extras.length ? "3d" : "explorar" });
        dispatch({ type: "UI", ui: { focus: cid, seed: { id: uid(), clientId: cid, pnr, destKey: o.k, mes: o.r.mes, ad: F.ad, ni: F.ni, h: o.h, f: o.f, noches: o.r.noches, extras, via: extras.length ? "3d" : "explorar" } } });
        go("concierge");
        toast(extras.length ? `Configuración 3D guardada: ${DEST[o.k].n} con ${extras.length} mejora${extras.length > 1 ? "s" : ""}, lista en Concierge IA.` : `Tu cotización de ${DEST[o.k].n} está lista en Concierge IA.`);
    };
}
function go3D(dispatch, go, k) { const sc = EXPLORE[k] && EXPLORE[k].scene; if (!sc)
    return; dispatch({ type: "UI", ui: { scene: sc, sceneDest: k } }); go("explorar-3d"); }
function Stepper({ label, value, min, max, onChange }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="text-sm">
                {label}
            </span>
            <div className="inline-flex items-center bd rounded-md sf">
                <button
                    className="px-2.5 py-1 mut hv"
                    aria-label={"Menos " + label.toLowerCase()}
                    disabled={value <= min}
                    onClick={() => onChange(value - 1)}>
                    −
                </button>
                <span
                    className="tn text-sm font-semibold text-center"
                    style={{ minWidth: 22 }}
                    aria-live="polite">
                    {value}
                </span>
                <button
                    className="px-2.5 py-1 mut hv"
                    aria-label={"Más " + label.toLowerCase()}
                    disabled={value >= max}
                    onClick={() => onChange(value + 1)}>
                    +
                </button>
            </div>
        </div>
    );
}
function ExploreMap({ sel, onPick, F }) {
    const wrap = useRef(null);
    const [pw, setPw] = useState(720);
    useEffect(() => { const el = wrap.current; if (!el || typeof ResizeObserver === "undefined")
        return; const ro = new ResizeObserver(([e]) => { if (e.contentRect.width > 10)
        setPw(e.contentRect.width); }); ro.observe(el); return () => ro.disconnect(); }, []);
    const x0 = MX(-118), x1 = MX(64), y0 = MY(52), y1 = MY(-22), W = x1 - x0, H = y1 - y0, k = W / pw;
    const o = { x: MX(UIO.lng), y: MY(UIO.lat) };
    return (
        <div
            ref={wrap}
            className="relative w-full"
            style={{ aspectRatio: `${W} / ${H}` }}>
            <svg
                viewBox={`${x0} ${y0} ${W} ${H}`}
                width="100%"
                height="100%"
                role="img"
                aria-label="Mapa de destinos desde Quito"
                style={{ display: "block", background: "#F8F8F4", position: "absolute", inset: 0 }}>
                {[-90, -60, -30, 0, 30, 60].map(g => <line
                    key={"x" + g}
                    x1={MX(g)}
                    y1={y0}
                    x2={MX(g)}
                    y2={y1}
                    stroke="#EDEDE6"
                    strokeWidth={k} />)}
                {[-15, 0, 15, 30, 45].map(g => <line
                    key={"y" + g}
                    x1={x0}
                    y1={MY(g)}
                    x2={x1}
                    y2={MY(g)}
                    stroke={g === 0 ? "#D2D2C8" : "#EDEDE6"}
                    strokeWidth={k}
                    strokeDasharray={g === 0 ? `${4 * k} ${5 * k}` : null} />)}
                <path
                    d={LAND_D}
                    fill="#EFEFE8"
                    stroke="#D2D2C8"
                    strokeWidth={k}
                    strokeLinejoin="round" />
                {EXKEYS.map(key => {
                    const d = DEST[key], p = { x: MX(d.lng), y: MY(d.lat) }, dist = Math.hypot(p.x - o.x, p.y - o.y), c = { x: (o.x + p.x) / 2, y: (o.y + p.y) / 2 - Math.min(120, dist * 0.3 + 6) }, on = sel === key;
                    return (
                        <g key={"r" + key}>
                            <path
                                d={`M${o.x},${o.y} Q${c.x},${c.y} ${p.x},${p.y}`}
                                fill="none"
                                stroke={on ? "#14140F" : "#B4B4AA"}
                                strokeWidth={(on ? 2 : 1.1) * k}
                                strokeDasharray={on ? null : `${3 * k} ${4 * k}`}
                                style={{ transition: "stroke .28s cubic-bezier(.22,1,.36,1)" }} />
                            {on && <PlaneOnPath o={o} c={c} p={p} k={k * 1.1} dur={2400} />}
                        </g>
                    );
                })}
                <circle cx={o.x} cy={o.y} r={6 * k} fill="#14140F" />
                <text
                    x={o.x + 10 * k}
                    y={o.y + 16 * k}
                    fontSize={12 * k}
                    fontWeight="600"
                    fill="#14140F"
                    paintOrder="stroke"
                    stroke="#F8F8F4"
                    strokeWidth={3 * k}>
                    Quito
                </text>
                {EXKEYS.map(key => {
                    const d = DEST[key], E = EXPLORE[key], p = { x: MX(d.lng), y: MY(d.lat) }, on = sel === key, pp = explorePkg(key, F).pp;
                    return (
                        <g
                            key={key}
                            className="cursor-pointer"
                            role="button"
                            tabIndex={0}
                            aria-pressed={on}
                            aria-label={`${d.n}, desde ${fmt(pp)} por persona`}
                            onClick={() => onPick(key)}
                            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    onPick(key);
                                } }}>
                            <circle
                                cx={p.x}
                                cy={p.y}
                                r={(on ? 9 : 7) * k}
                                fill={on ? "#14140F" : "#FFFFFF"}
                                stroke="#14140F"
                                strokeWidth={1.6 * k}
                                style={{ transition: "r .2s cubic-bezier(.22,1,.36,1), fill .2s cubic-bezier(.22,1,.36,1)" }} />
                            <text
                                x={p.x + E.lab[0] * k}
                                y={p.y + E.lab[1] * k}
                                textAnchor={E.lab[2]}
                                fontSize={12.5 * k}
                                fontWeight="600"
                                fill="#14140F"
                                paintOrder="stroke"
                                stroke="#F8F8F4"
                                strokeWidth={3.5 * k}>
                                {d.n.replace(" y Riviera Maya", "").replace(" y Abu Dabi", "").replace(" y España", "")}
                            </text>
                            <text
                                x={p.x + E.lab[0] * k}
                                y={p.y + (E.lab[1] + 14) * k}
                                textAnchor={E.lab[2]}
                                fontSize={11 * k}
                                fill="#6E6E64"
                                paintOrder="stroke"
                                stroke="#F8F8F4"
                                strokeWidth={3.5 * k}>
                                {"desde "}
                                {fmt(pp)}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}
function ExploreView({ aiOn }) {
    const { state: s, dispatch, go } = useStore();
    const armar = useArmar();
    const [pid, setPid] = useState(s.ui.profile !== undefined ? s.ui.profile : "sofia");
    const prof = PROFILES.find(p => p.id === pid);
    const [mode, setMode] = useState("nl");
    const [text, setText] = useState(QUICK[0]);
    const [F, setF] = useState(() => parseExplore(QUICK[0], { ...PROFILES[0].f, mes: null, max: null }));
    const [sel, setSel] = useState("crucero");
    const [cmp, setCmp] = useState([]);
    const [showCmp, setShowCmp] = useState(false);
    const [aiTxt, setAiTxt] = useState(null);
    const [cmpN, setCmpN] = useState(0);
    const set = p => { setF(f => ({ ...f, ...p })); setShowCmp(false); };
    const pickProfile = id => { const p = PROFILES.find(x => x.id === id); setPid(id); dispatch({ type: "UI", ui: { profile: id } }); setF(f => ({ ...f, ...p.f, hint: null })); setCmp([]); setShowCmp(false); };
    const run = t => { const n = parseExplore(t, { ...F, mes: null, max: null }); setText(t); setF(n); if (n.dest)
        setSel(n.dest); setCmp([]); setShowCmp(false); };
    const keys = F.dest ? [F.dest] : (F.tag ? EXKEYS.filter(k => DEST[k].tags.includes(F.tag)) : EXKEYS);
    let opts = F.dest ? DEST[F.dest].hot.map((_, h) => explorePkg(F.dest, F, h)) : (keys.length ? keys : EXKEYS).map(k => explorePkg(k, F));
    const hintHit = o => F.hint && F.hint.test(o.hotel.n + " " + o.hotel.perk) ? 0 : 1;
    opts = opts.sort((a, b) => (hintHit(a) - hintHit(b)) || (a.over - b.over) || a.pp - b.pp);
    const cur = explorePkg(sel, F), E = EXPLORE[sel];
    const toggle = id => setCmp(c => c.includes(id) ? c.filter(x => x !== id) : c.length >= 3 ? c : [...c, id]);
    const chosen = opts.filter(o => cmp.includes(o.id));
    const pax = F.ad + F.ni;
    const compare = async () => {
        setShowCmp(true);
        setAiTxt(null);
        setCmpN(n => n + 1);
        if (aiOn && chosen.length >= 2) {
            const t = await askClaude(`Eres asesor de viajes de Marketing VIP (Quito). Compara en máximo 2 frases, en español cálido y concreto, sin listas ni markdown, estas opciones para un viajero que ${prof.why}: ${chosen.map(o => `${DEST[o.k].n} con ${o.hotel.n} (${o.hotel.perk}), ${fmt(o.pp)} por persona, cancelación gratis hasta ${o.par.cancel} días antes, ${o.flight.esc ? o.flight.esc + " escala" : "vuelo directo"}`).join("; ")}. Di cuál recomiendas y por qué.`);
            if (t)
                setAiTxt(t.trim());
        }
    };
    const best = f => { if (chosen.length < 2)
        return null; const v = chosen.map(f), m = Math.max(...v); return v.filter(x => x === m).length === 1 ? chosen[v.indexOf(m)] : null; };
    const cheapest = best(o => -o.pp), mostSave = best(o => o.par.ota - o.par.mv), flex = best(o => o.par.cancel), fastest = best(o => -o.flight.dur);
    const cheapestAny = chosen.length ? chosen.reduce((a, b) => b.pp < a.pp ? b : a) : null;
    const fitFor = o => pid === "cordero" ? /niños|familia|parque|cocina/i.test(o.hotel.perk + o.hotel.n) : pid === "sofia" ? /boutique|villa|suite|yate/i.test(o.hotel.perk + o.hotel.n) : /todo incluido/i.test(o.hotel.perk + o.hotel.n);
    const pick = chosen.find(fitFor) || cheapestAny;
    const tpl = pick && `Para ${prof.n.split(" ")[0] === "Invitado" ? "ti" : prof.n.split(" ")[0]}, que ${prof.why}, encaja mejor ${DEST[pick.k].n} con ${pick.hotel.n}: ${pick.hotel.perk.toLowerCase()}${pick === cheapestAny ? " y además es la opción más económica" : `, por ${fmt(pick.pp - cheapestAny.pp)} más por persona que la más económica (${DEST[cheapestAny.k].n})`}. ${flex && flex !== pick ? `Si buscas flexibilidad, ${DEST[flex.k].n} permite cancelar gratis hasta ${flex.par.cancel} días antes.` : flex === pick ? `También tiene la cancelación gratuita más amplia (${pick.par.cancel} días).` : `Todas permiten cancelar gratis hasta ${pick.par.cancel} días antes.`}`;
    return (
        <div>
            <div className="px-6 md:px-8 pt-8 pb-5 sf bb">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="ed text-3xl md:text-4xl" style={{ maxWidth: "20ch" }}>
                            ¿A dónde te provoca ir desde Quito?
                        </h1>
                        <p className="mut mt-2 text-base" style={{ maxWidth: "60ch" }}>
                            Busca por destino o cuéntanos tu viaje con tus palabras. Te mostramos la mejor época, el precio por persona y lo que incluye.
                        </p>
                    </div>
                    <label className="text-xs mut flex items-center gap-2">
                        Viajas como
                        <select
                            className="inp"
                            style={{ width: "auto", padding: "6px 10px", fontSize: 14 }}
                            value={pid || ""}
                            onChange={e => pickProfile(e.target.value || null)}>
                            {PROFILES.map(p => <option key={p.n} value={p.id || ""}>
                                {p.n}
                            </option>)}
                        </select>
                    </label>
                </div>
                <div className="mt-5 bd rounded-lg overflow-hidden" style={{ maxWidth: 980 }}>
                    <div className="flex bb sb">
                        {[["dest", "Por destino"], ["nl", "En tus propias palabras"]].map(([k, l]) => <button
                            key={k}
                            role="tab"
                            aria-selected={mode === k}
                            onClick={() => setMode(k)}
                            className={"px-4 py-2.5 text-sm " + (mode === k ? "sf font-semibold ink" : "mut hv")}
                            style={mode === k ? { boxShadow: "inset 0 -2px 0 #14140F" } : null}>
                            {l}
                        </button>)}
                    </div>
                    <div className="sf p-4 flex flex-col gap-3">
                        {mode === "nl" ? <React.Fragment>
                            <form className="flex gap-2" onSubmit={e => { e.preventDefault(); run(text); }}>
                                <div className="relative flex-1">
                                    <span className="absolute mut" style={{ left: 11, top: 11 }}>
                                        <Search size={16} />
                                    </span>
                                    <input
                                        className="inp"
                                        style={{ paddingLeft: 34 }}
                                        value={text}
                                        onChange={e => setText(e.target.value)}
                                        aria-label="Describe tu viaje"
                                        placeholder={"Ej. playa en julio con dos ni\u00F1os, todo incluido"} />
                                </div>
                                <button className="b1" type="submit">
                                    Buscar
                                </button>
                            </form>
                            <div className="flex flex-wrap gap-1.5">
                                {QUICK.map(q => <button
                                    key={q}
                                    className="b2"
                                    style={{ padding: "4px 10px", fontSize: 12.5 }}
                                    onClick={() => run(q)}>
                                    {q}
                                </button>)}
                            </div>
                        </React.Fragment> : <div className="flex flex-wrap items-end gap-3">
                            <label className="text-xs mut">
                                Destino
                                <select
                                    className="inp mt-1"
                                    style={{ width: 220 }}
                                    value={F.dest || ""}
                                    onChange={e => { set({ dest: e.target.value || null, tag: null, hint: null }); if (e.target.value)
                                            setSel(e.target.value); }}>
                                    <option value="">
                                        Todos los destinos
                                    </option>
                                    {EXKEYS.map(k => <option key={k} value={k}>
                                        {DEST[k].n}
                                    </option>)}
                                </select>
                            </label>
                            <label className="text-xs mut">
                                Mes
                                <select
                                    className="inp mt-1"
                                    style={{ width: 150 }}
                                    value={F.mes || ""}
                                    onChange={e => set({ mes: e.target.value || null })}>
                                    <option value="">
                                        Mejor época
                                    </option>
                                    {MESES.map(m => { const M = m[0].toUpperCase() + m.slice(1); return (
                                        <option key={m} value={M}>
                                            {M}
                                        </option>
                                    ); })}
                                </select>
                            </label>
                        </div>}
                        <div
                            className="flex flex-wrap items-center gap-2 text-sm"
                            aria-label="Filtros">
                            <span className="text-xs mut">
                                Filtros
                            </span>
                            {F.dest && <span
                                className="inline-flex items-center gap-1.5 bd rounded-full pl-2.5 pr-1 py-0.5 sb">
                                {DEST[F.dest].n}
                                <button
                                    aria-label="Quitar destino"
                                    className="mut hv rounded-full p-0.5"
                                    onClick={() => set({ dest: null, hint: null })}>
                                    <X size={12} />
                                </button>
                            </span>}
                            {F.tag && !F.dest && <span
                                className="inline-flex items-center gap-1.5 bd rounded-full pl-2.5 pr-1 py-0.5 sb">
                                {"Estilo: "}
                                {F.tag}
                                <button
                                    aria-label="Quitar estilo de viaje"
                                    className="mut hv rounded-full p-0.5"
                                    onClick={() => set({ tag: null })}>
                                    <X size={12} />
                                </button>
                            </span>}
                            <label
                                className="inline-flex items-center gap-1.5 bd rounded-full px-2.5 py-0.5 sf">
                                Mes
                                <select
                                    aria-label="Mes"
                                    className="bg-transparent text-sm font-medium"
                                    value={F.mes || ""}
                                    onChange={e => set({ mes: e.target.value || null })}>
                                    <option value="">
                                        Mejor época
                                    </option>
                                    {MESES.map(m => { const M = m[0].toUpperCase() + m.slice(1); return (
                                        <option key={m} value={M}>
                                            {M}
                                        </option>
                                    ); })}
                                </select>
                            </label>
                            <span className="inline-flex items-center gap-1 bd rounded-full px-1 py-0.5 sf">
                                <button
                                    aria-label="Menos adultos"
                                    className="px-1.5 mut hv rounded-full"
                                    disabled={F.ad <= 1}
                                    onClick={() => set({ ad: F.ad - 1 })}>
                                    −
                                </button>
                                <span className="tn">
                                    {F.ad}
                                    {" adultos"}
                                </span>
                                <button
                                    aria-label={"M\u00E1s adultos"}
                                    className="px-1.5 mut hv rounded-full"
                                    disabled={F.ad >= 8}
                                    onClick={() => set({ ad: F.ad + 1 })}>
                                    +
                                </button>
                            </span>
                            <span className="inline-flex items-center gap-1 bd rounded-full px-1 py-0.5 sf">
                                <button
                                    aria-label={"Menos ni\u00F1os"}
                                    className="px-1.5 mut hv rounded-full"
                                    disabled={F.ni <= 0}
                                    onClick={() => set({ ni: F.ni - 1 })}>
                                    −
                                </button>
                                <span className="tn">
                                    {F.ni}
                                    {" ni\u00F1os"}
                                </span>
                                <button
                                    aria-label={"M\u00E1s ni\u00F1os"}
                                    className="px-1.5 mut hv rounded-full"
                                    disabled={F.ni >= 4}
                                    onClick={() => set({ ni: F.ni + 1 })}>
                                    +
                                </button>
                            </span>
                            <div className="seg" role="group" aria-label="Estilo">
                                <SegPill />
                                {STYLES.map(([k, l]) => <button
                                    key={k}
                                    aria-pressed={F.style === k && !F.hint}
                                    onClick={() => set({ style: k, hint: null })}
                                    style={{ padding: "3px 10px" }}>
                                    {l}
                                </button>)}
                            </div>
                            {F.hint && <span
                                className="inline-flex items-center gap-1.5 bd rounded-full pl-2.5 pr-1 py-0.5 sb">
                                En yate
                                <button
                                    aria-label="Quitar yate"
                                    className="mut hv rounded-full p-0.5"
                                    onClick={() => set({ hint: null })}>
                                    <X size={12} />
                                </button>
                            </span>}
                            <label
                                className="inline-flex items-center gap-1.5 bd rounded-full px-2.5 py-0.5 sf">
                                Máx. por persona
                                <input
                                    aria-label={"Presupuesto m\u00E1ximo por persona"}
                                    className="tn bg-transparent font-medium"
                                    style={{ width: 64, outline: "none" }}
                                    inputMode="numeric"
                                    value={F.max || ""}
                                    placeholder="sin tope"
                                    onChange={e => set({ max: +e.target.value.replace(/\D/g, "") || null })} />
                            </label>
                        </div>
                    </div>
                </div>
            </div>
            <div className="p-6 md:p-8 flex flex-col gap-6">
                <div className="xsplit sf bd rounded-lg overflow-hidden">
                    <div className="relative flex items-center" style={{ background: "#F8F8F4" }}>
                        <ExploreMap sel={sel} onPick={k => setSel(k)} F={F} />
                        <div
                            className="absolute text-xs mut px-2 py-1 rounded"
                            style={{ left: 10, top: 10, background: "rgba(255,255,255,.9)", border: "1px solid #D2D2C8" }}>
                            Toca un destino
                        </div>
                    </div>
                    <div key={sel} className="vin flex flex-col p-5 gap-4 xside">
                        <div>
                            <div className="lbl">
                                {"Desde Quito \u00B7 "}
                                {cur.flight.esc ? cur.flight.esc + " escala" : "vuelo directo"}
                                {" \u00B7 "}
                                <span className="tn">
                                    {durTxt(cur.flight.dur)}
                                </span>
                            </div>
                            <h2 className="ed text-2xl mt-1">
                                {DEST[sel].n}
                            </h2>
                            <p className="text-sm mut mt-1">
                                {E.blurb}
                            </p>
                        </div>
                        <dl
                            className="grid grid-cols-3 bd rounded-md text-sm"
                            style={{ gap: 1, background: "#D2D2C8" }}>
                            {[["Mejor época", E.season], ["Clima promedio", E.clima], ["Duración sugerida", E.dias]].map(([l, v]) => <div key={l} className="sf px-3 py-2">
                                <dt className="text-xs mut">
                                    {l}
                                </dt>
                                <dd className="font-medium mt-0.5">
                                    {v}
                                </dd>
                            </div>)}
                        </dl>
                        <div className="flex flex-col gap-2">
                            <Stepper
                                label="Adultos"
                                value={F.ad}
                                min={1}
                                max={8}
                                onChange={v => set({ ad: v })} />
                            <Stepper
                                label={"Ni\u00F1os"}
                                value={F.ni}
                                min={0}
                                max={4}
                                onChange={v => set({ ni: v })} />
                            <div className="flex items-center justify-between gap-3">
                                <span className="text-sm">
                                    Estilo
                                </span>
                                <div className="seg" role="group" aria-label="Estilo del viaje">
                                    <SegPill />
                                    {STYLES.map(([k, l]) => <button
                                        key={k}
                                        aria-pressed={F.style === k && !F.hint}
                                        onClick={() => set({ style: k, hint: null })}>
                                        {l}
                                    </button>)}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-end justify-between gap-3 bt pt-3">
                            <div>
                                <div className="text-xs mut">
                                    Desde, por persona
                                </div>
                                <div className="text-3xl font-semibold" style={{ letterSpacing: "-.02em" }}>
                                    <AN v={cur.pp} f={fmt} />
                                </div>
                                <div className="text-xs mut">
                                    <AN v={cur.tot} f={fmt} />
                                    {" en total \u00B7 "}
                                    <span className="tn">
                                        {pax}
                                    </span>
                                    {" viajeros \u00B7 "}
                                    {cur.hotel.n}
                                </div>
                            </div>
                            {cur.inSeason ? <Status k="ok">
                                Mejor época
                            </Status> : <Status k="warn">
                                Fuera de temporada alta
                            </Status>}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-auto">
                            <button className="b1" onClick={() => armar(cur, F, pid)}>
                                <MessageSquare size={14} />
                                Armar con Concierge IA
                            </button>
                            {E.scene && <button className="b2" onClick={() => go3D(dispatch, go, sel)}>
                                <Cube size={14} />
                                Explorar en 3D
                            </button>}
                            <button
                                className="b2"
                                onClick={() => { set({ dest: sel, tag: null }); setTimeout(() => { const el = document.getElementById("xres"); if (el)
                                        el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); }}>
                                Ver opciones
                            </button>
                        </div>
                    </div>
                </div>
                <section id="xres" aria-label="Resultados">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                        <h2 className="ed text-xl">
                            {F.dest ? `Opciones en ${DEST[F.dest].n}` : "Opciones para tu viaje"}
                            {" "}
                            <span className="tn mut text-base font-normal">
                                {opts.length}
                            </span>
                        </h2>
                        <span className="text-xs mut">
                            Marca 2 o 3 para compararlas
                        </span>
                    </div>
                    {showCmp && chosen.length >= 2 && <div
                        key={"cmp" + cmpN}
                        className="vin shim sf bd rounded-lg mb-4 overflow-hidden"
                        aria-live="polite">
                        <div className="px-4 py-3 bb flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold">
                                Comparación con IA
                            </span>
                            <button
                                className="mut hv rounded p-1"
                                aria-label={"Cerrar comparaci\u00F3n"}
                                onClick={() => setShowCmp(false)}>
                                <X size={14} />
                            </button>
                        </div>
                        <p className="px-4 py-3 text-sm bb sb">
                            {aiTxt || tpl}
                        </p>
                        <div className="overflow-x-auto scr">
                            <table className="tbl" style={{ minWidth: 560 }}>
                                <thead>
                                    <tr>
                                        <th />
                                        {chosen.map(o => <th key={o.id} style={{ color: "#14140F", fontWeight: 600, fontSize: 13 }}>
                                            {DEST[o.k].n}
                                            <div className="mut font-normal" style={{ fontSize: 12 }}>
                                                {o.hotel.n}
                                            </div>
                                        </th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {[
                                        ["Precio por persona", o => <React.Fragment>
                                            <span className="tn font-semibold">
                                                {fmt(o.pp)}
                                            </span>
                                            {o === cheapest && <div>
                                                <Status k="ok">
                                                    Mejor precio
                                                </Status>
                                            </div>}
                                        </React.Fragment>],
                                        ["Total del viaje", o => <span className="tn">
                                            {fmt(o.tot)}
                                        </span>],
                                        ["Ahorro vs. portales públicos", o => { const v = o.par.ota - o.par.mv; return (
                                            <React.Fragment>
                                                {v > 0 ? <span className="tn">
                                                    {fmt(v)}
                                                </span> : <span className="mut">
                                                    Mismo precio
                                                </span>}
                                                {o === mostSave && v > 0 && <div>
                                                    <Status k="ok">
                                                        Más ahorro
                                                    </Status>
                                                </div>}
                                            </React.Fragment>
                                        ); }],
                                        ["Cancelación gratuita", o => <React.Fragment>
                                            <span>
                                                {"Hasta "}
                                                <span className="tn">
                                                    {o.par.cancel}
                                                </span>
                                                {" d\u00EDas antes"}
                                            </span>
                                            {o === flex && <div>
                                                <Status k="ok">
                                                    Más flexible
                                                </Status>
                                            </div>}
                                        </React.Fragment>],
                                        ["Vuelo desde Quito", o => <React.Fragment>
                                            <span>
                                                {o.flight.esc ? o.flight.esc + " escala" : "Directo"}
                                                {" \u00B7 "}
                                                <span className="tn">
                                                    {durTxt(o.flight.dur)}
                                                </span>
                                            </span>
                                            {o === fastest && <div>
                                                <Status k="ok">
                                                    Más rápido
                                                </Status>
                                            </div>}
                                        </React.Fragment>],
                                        ["Ubicación y amenidades", o => <span>
                                            {o.hotel.perk}
                                            {" \u00B7 "}
                                            <span className="tn">
                                                {o.hotel.st}
                                            </span>
                                            {" estrellas"}
                                        </span>],
                                        ["Época", o => o.inSeason ? <Status k="ok">
                                            Mejor época
                                        </Status> : <Status k="warn">
                                            Fuera de temporada alta
                                        </Status>],
                                        ["Para tu perfil", o => fitFor(o) ? <Status k="act">
                                            Encaja con tu estilo
                                        </Status> : <span className="mut">
                                            —
                                        </span>],
                                    ].map(([l, f]) => <tr key={l}>
                                        <td className="mut" style={{ whiteSpace: "nowrap" }}>
                                            {l}
                                        </td>
                                        {chosen.map(o => <td key={o.id}>
                                            {f(o)}
                                        </td>)}
                                    </tr>)}
                                </tbody>
                            </table>
                        </div>
                    </div>}
                    <div
                        key={JSON.stringify([F.dest, F.tag, F.style, F.ad, F.ni, F.mes, !!F.hint])}
                        className="stg grid gap-3 xgrid">
                        {opts.map((o, i) => {
                            const on = cmp.includes(o.id), save = o.par.ota - o.par.mv;
                            return (
                                <article
                                    key={o.id}
                                    style={{ "--i": i, boxShadow: on ? "inset 0 0 0 1px #14140F" : "none" }}
                                    className="sf bd rounded-lg p-4 flex flex-col gap-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="text-xs mut">
                                                {DEST[o.k].n}
                                                {" \u00B7 "}
                                                {o.r.mes}
                                            </div>
                                            <h3
                                                className="font-semibold text-base mt-0.5"
                                                style={{ letterSpacing: "-.015em" }}>
                                                {o.hotel.n}
                                            </h3>
                                            <div className="text-xs mut">
                                                {o.hotel.perk}
                                            </div>
                                        </div>
                                        <label
                                            className="inline-flex items-center gap-1.5 text-xs cursor-pointer whitespace-nowrap">
                                            <input
                                                type="checkbox"
                                                checked={on}
                                                disabled={!on && cmp.length >= 3}
                                                onChange={() => toggle(o.id)}
                                                style={{ accentColor: "#14140F" }} />
                                            Comparar
                                        </label>
                                    </div>
                                    <ul className="text-xs flex flex-col gap-1">
                                        <li className="flex justify-between gap-2">
                                            <span className="mut">
                                                Vuelo
                                            </span>
                                            <span>
                                                {o.flight.air}
                                                {" \u00B7 "}
                                                {o.flight.esc ? o.flight.esc + " escala" : "directo"}
                                                {" \u00B7 "}
                                                <span className="tn">
                                                    {durTxt(o.flight.dur)}
                                                </span>
                                            </span>
                                        </li>
                                        <li className="flex justify-between gap-2">
                                            <span className="mut">
                                                Estancia
                                            </span>
                                            <span>
                                                <span className="tn">
                                                    {o.r.noches}
                                                </span>
                                                {" noches \u00B7 traslados y seguro"}
                                            </span>
                                        </li>
                                        <li className="flex justify-between gap-2">
                                            <span className="mut">
                                                Cancelación gratuita
                                            </span>
                                            <span>
                                                {"hasta "}
                                                <span className="tn">
                                                    {o.par.cancel}
                                                </span>
                                                {" d\u00EDas antes"}
                                            </span>
                                        </li>
                                    </ul>
                                    <div className="flex items-end justify-between gap-2 bt pt-3 mt-auto">
                                        <div>
                                            <div className="text-xl font-semibold tn" style={{ letterSpacing: "-.02em" }}>
                                                {fmt(o.pp)}
                                            </div>
                                            <div className="text-xs mut">
                                                {"por persona \u00B7 "}
                                                <span className="tn">
                                                    {fmt(o.tot)}
                                                </span>
                                                {" total"}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            {save > 0 && <Status k="ok">
                                                {"Ahorras "}
                                                <span className="tn">
                                                    {fmt(save)}
                                                </span>
                                            </Status>}
                                            {o.over && <Status k="warn">
                                                Sobre tu tope
                                            </Status>}
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <button className="b1 flex-1 justify-center" onClick={() => armar(o, F, pid)}>
                                            <MessageSquare size={14} />
                                            Armar con Concierge IA
                                        </button>
                                        {EXPLORE[o.k].scene && <button className="b2" onClick={() => go3D(dispatch, go, o.k)}>
                                            <Cube size={14} />
                                            Explorar en 3D
                                        </button>}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    <p
                        className="text-xs mut mt-3"
                        style={{ paddingBottom: cmp.length ? 72 : 0 }}>
                        Precios de ejemplo por persona con vuelo desde Quito, hotel, traslados y seguro.
                    </p>
                </section>
            </div>
            {cmp.length > 0 && <div className="sticky bottom-0 z-10 fi" style={{ padding: "0 24px 16px" }}>
                <div
                    className="inkbg rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    style={{ maxWidth: 760, margin: "0 auto" }}>
                    <span className="text-sm">
                        <span className="tn">
                            {cmp.length}
                        </span>
                        {" de 3 seleccionadas"}
                        {cmp.length < 2 ? " · marca una más" : ""}
                    </span>
                    <div className="flex gap-2">
                        <button
                            className="b2"
                            style={{ background: "transparent", color: "#FAFAF5", borderColor: "rgba(250,250,245,.35)" }}
                            onClick={() => { setCmp([]); setShowCmp(false); }}>
                            Limpiar
                        </button>
                        <button
                            className="b2"
                            style={{ color: "#14140F" }}
                            disabled={cmp.length < 2}
                            onClick={() => { compare(); setTimeout(() => { const el = document.getElementById("xres"); if (el)
                                    el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30); }}>
                            Comparar con IA
                        </button>
                    </div>
                </div>
            </div>}
        </div>
    );
}
/* ================= EXPLORAR EN 3D ================= */
const AMBS = [["dia", "Día"], ["atardecer", "Atardecer"], ["noche", "Noche"]];
const CAM0 = { crucero: { rx: 58, rz: -28 }, galapagos: { rx: 48, rz: -8 }, resort: { rx: 56, rz: -18 } };
const SHIP_D = "M24,30 L420,30 Q536,38 554,90 Q536,142 420,150 L24,150 Q12,150 12,138 L12,42 Q12,30 24,30 Z";
const DECKS = [
    { id: 12, n: "Cubierta 12", sub: "Sol y piscina", cam: { rx: 50, rz: -18 }, addon: { id: "cabana", n: "Cabaña privada junto a la piscina", per: "viaje", price: 180 } },
    { id: 9, n: "Cubierta 9", sub: "Suites con balcón y cabinas", cam: { rx: 56, rz: -42 } },
    { id: 6, n: "Cubierta 6", sub: "Restaurantes y teatro", cam: { rx: 60, rz: 24 }, addon: { id: "cena", n: "Cena de especialidad con show", per: "persona", price: 65 } },
    { id: 0, n: "Casco y ruta", sub: "Miami · Cozumel · Gran Caimán · Nassau", cam: { rx: 34, rz: 0 } },
];
const CABINS = [["interior", "Interior", 0], ["vista", "Vista al mar", 1], ["balcon", "Suite con balcón", 2]];
const PORTS = [["Miami", 150, 90], ["Cozumel", 90, 440], ["Gran Caimán", 470, 470], ["Nassau", 770, 120]];
const GAL_STOPS = [
    { isla: "Baltra", x: 646, y: 212, t: "Llegada y bienvenida a bordo", d: "Vuelo Quito → Baltra, traslado al yate y primera navegación al atardecer.", av: ["Iguanas terrestres", "Fragatas"] },
    { isla: "Bartolomé", x: 540, y: 196, t: "Pináculo de Bartolomé", d: "Caminata al mirador volcánico y snorkel en la bahía.", av: ["Pingüinos de Galápagos", "Lobos marinos"] },
    { isla: "Santa Cruz", x: 612, y: 402, t: "Tortugas gigantes en la parte alta", d: "Reserva El Chato y visita a la Estación Charles Darwin.", av: ["Tortugas gigantes", "Pinzones de Darwin"] },
    { isla: "Isabela", x: 272, y: 444, t: "Humedales y bahía de Puerto Villamil", d: "Kayak en Las Tintoreras y paseo por los humedales.", av: ["Flamencos", "Tiburones de arrecife"] },
    { isla: "Baltra", x: 652, y: 228, t: "Regreso a Quito", d: "Desayuno a bordo, último paseo en panga y traslado al aeropuerto.", av: ["Piqueros de patas azules"] },
];
const ISLANDS = [
    { n: "Isabela", c: [235, 300], d: "M250,120 L300,150 L292,230 L332,300 L322,400 L262,470 L192,452 L172,382 L212,322 L182,262 L142,202 L152,150 Z" },
    { n: "Santiago", c: [468, 178], d: "M420,150 L500,138 L530,170 L512,212 L452,220 L418,190 Z" },
    { n: "Bartolomé", c: [540, 196], d: "M528,188 L548,184 L554,198 L538,206 Z" },
    { n: "Santa Cruz", c: [612, 330], d: "M560,262 L640,250 L700,292 L708,360 L664,412 L590,418 L548,372 L540,306 Z" },
    { n: "Baltra", c: [646, 214], d: "M632,198 L662,200 L664,226 L640,232 L628,216 Z" },
];
const GAL_CABINS = [["doble", "Cabina doble", 0], ["superior", "Cabina superior con ventanal", 380]];
const ZONES = [
    { id: "villas", n: "Villas frente al mar", sub: "Acceso directo a la arena, terraza privada", delta: 140, cam: { rx: 54, rz: -14 } },
    { id: "boutique", n: "Edificio Boutique", sub: "Suites de diseño, piso alto con vista", delta: 60, cam: { rx: 50, rz: 34 } },
    { id: "piscina", n: "Piscina infinita y Club de playa", sub: "Habitación a pasos de la piscina y del club", delta: 90, cam: { rx: 62, rz: -2 } },
];
const VIEWS3 = [["mar", "Vista al mar", 0], ["jardin", "Vista al jardín", -35]];
function Layer({ w, h, z = 0, x = 0, y = 0, children, className = "", style, onClick, label }) {
    return (
        <div
            className={"pl " + className}
            role={onClick ? "button" : undefined}
            tabIndex={onClick ? 0 : undefined}
            aria-label={label}
            onClick={onClick}
            onKeyDown={onClick ? e => { if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onClick();
                } } : undefined}
            style={{ width: w, height: h, left: x - w / 2, top: y - h / 2, transform: `translateZ(${z}px)`, ...style }}>
            {children}
        </div>
    );
}
function Box({ x, y, w, d, h, sel, onClick, label, win }) {
    const face = { position: "absolute", background: "var(--hull)", boxShadow: sel ? "inset 0 0 0 2px #3B82F6" : "inset 0 0 0 1px var(--deckLine)", transition: "background-color .6s, box-shadow .3s" };
    const W = ({ n, wd }) => win ? <svg width="100%" height="100%" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => <rect
            key={i}
            x={6 + (i % Math.max(1, Math.floor(wd / 14))) * 14}
            y={6 + Math.floor(i / Math.max(1, Math.floor(wd / 14))) * 14}
            width="7"
            height="7"
            style={{ fill: "var(--win)" }} />)}
    </svg> : null;
    return (
        <div
            className="pl"
            role={onClick ? "button" : undefined}
            aria-label={label}
            tabIndex={onClick ? 0 : undefined}
            onClick={onClick}
            onKeyDown={onClick ? e => { if (e.key === "Enter")
                    onClick(); } : undefined}
            style={{ left: x, top: y, width: w, height: d }}>
            <div
                style={{ ...face, left: 0, top: d, width: w, height: h, transformOrigin: "top", transform: "rotateX(90deg)" }}>
                <W n={Math.floor(w / 14) * Math.floor(h / 14)} wd={w} />
            </div>
            <div
                style={{ ...face, left: 0, top: 0, width: w, height: h, transformOrigin: "top", transform: "rotateX(90deg) translateY(0)" }} />
            <div
                style={{ ...face, left: 0, top: 0, width: h, height: d, transformOrigin: "left", transform: "rotateY(-90deg)" }} />
            <div
                style={{ ...face, left: w, top: 0, width: h, height: d, transformOrigin: "left", transform: "rotateY(-90deg)" }} />
            <div
                style={{ ...face, inset: 0, width: w, height: d, transform: `translateZ(${h}px)`, background: sel ? "rgba(59,130,246,.22)" : "var(--deck)" }} />
        </div>
    );
}
function Billboard({ x, y, z, cam, children, style }) {
    return (
        <div
            className="pl"
            style={{ left: x, top: y, width: 0, height: 0, transform: `translateZ(${z}px) rotateZ(${-cam.rz}deg) rotateX(${-cam.rx}deg)`, transition: "none", ...style }}>
            {children}
        </div>
    );
}
function Explore3DView() {
    const { state: s, dispatch, go } = useStore();
    const armar = useArmar();
    const scene = s.ui.scene || "crucero";
    const [amb, setAmb] = useState("dia");
    const [cam, setCam] = useState(CAM0[scene]);
    const camRef = useRef(cam);
    camRef.current = cam;
    const [live, setLive] = useState(false);
    const [auto, setAuto] = useState(false);
    const [sc, setSc] = useState(1);
    const stageRef = useRef(null);
    const drag = useRef(null);
    const moved = useRef(false);
    const [F, setF] = useState({ ad: 2, ni: 0 });
    const [exploded, setExploded] = useState(false);
    const [deck, setDeck] = useState(9);
    const [cabin, setCabin] = useState("balcon");
    const [addons, setAddons] = useState({});
    const [day, setDay] = useState(0);
    const [playing, setPlaying] = useState(false);
    const yRef = useRef(null);
    const legRef = useRef(null);
    const [galCab, setGalCab] = useState("doble");
    const [zone, setZone] = useState("villas");
    const [view, setView] = useState("mar");
    useEffect(() => { setCam(CAM0[scene]); setAuto(false); setPlaying(false); }, [scene]);
    useEffect(() => { const el = stageRef.current; if (!el || typeof ResizeObserver === "undefined")
        return; const ro = new ResizeObserver(([e]) => setSc(Math.max(0.5, Math.min(1.05, e.contentRect.width / 980)))); ro.observe(el); return () => ro.disconnect(); }, []);
    useEffect(() => { if (!auto || reducedMotion())
        return; let raf; setLive(true); const step = () => { setCam(c => ({ ...c, rz: (c.rz + 0.18) % 360 })); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); return () => { cancelAnimationFrame(raf); setLive(false); }; }, [auto]);
    const focus = c => { setAuto(false); setLive(false); setCam(c); };
    const onDown = e => { if (e.button !== undefined && e.button !== 0)
        return; drag.current = { x: e.clientX, y: e.clientY, c: camRef.current }; moved.current = false; setAuto(false); };
    const onMove = e => { const d = drag.current; if (!d)
        return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!moved.current && Math.hypot(dx, dy) < 4)
        return; if (!moved.current) {
        moved.current = true;
        setLive(true);
        try {
            stageRef.current.setPointerCapture(e.pointerId);
        }
        catch (er) { }
    } setCam({ rz: d.c.rz + dx * 0.35, rx: Math.max(0, Math.min(78, d.c.rx - dy * 0.3)) }); };
    const onUp = () => { drag.current = null; setTimeout(() => setLive(false), 0); };
    const click = fn => () => { if (moved.current)
        return; fn(); };
    /* ---- precios y configuración ---- */
    const destKey = scene === "crucero" ? "crucero" : scene === "galapagos" ? "galapagos" : "cancun";
    const baseF = { ...F, style: "boutique", mes: null, max: null, hint: null };
    const hIdx = scene === "crucero" ? CABINS.find(c => c[0] === cabin)[2] : scene === "galapagos" ? 2 : 1;
    const o = explorePkg(destKey, baseF, hIdx), pax = F.ad + F.ni, rooms = o.r.rooms, noches = o.r.noches;
    const extras = [];
    if (scene === "crucero")
        DECKS.forEach(dk => { if (dk.addon && addons[dk.addon.id]) {
            const sell = dk.addon.per === "persona" ? dk.addon.price * pax : dk.addon.price;
            extras.push(li("extra", dk.addon.n + " · " + dk.n, "Royal Caribbean", Math.round(sell * 0.75), sell));
        } });
    if (scene === "galapagos") {
        const gc = GAL_CABINS.find(c => c[0] === galCab);
        if (gc[2])
            extras.push(li("extra", gc[1], "Yate Anahí", Math.round(gc[2] * pax * 0.78), gc[2] * pax));
    }
    if (scene === "resort") {
        const z = ZONES.find(x => x.id === zone), v = VIEWS3.find(x => x[0] === view);
        const sell = (z.delta + v[2]) * noches * rooms;
        if (sell)
            extras.push(li("extra", `${z.n} · ${v[1].toLowerCase()} · ${noches} noches`, o.hotel.n, Math.round(sell * 0.8), sell));
    }
    const lineBy = k => o.items.find(l => l.kind === k), extraSum = sum(extras, l => l.sellPrice), total = o.tot + extraSum;
    const config = scene === "crucero" ? [["Barco", "Royal Caribbean · 8 noches desde Miami"], ["Cabina", CABINS.find(c => c[0] === cabin)[1] + " · cubierta 9"], ["Ruta", "Miami → Cozumel → Gran Caimán → Nassau"], ...extras.map(e => ["Añadido", e.desc])]
        : scene === "galapagos" ? [["Yate", "Yate Anahí · 5 noches"], ["Cabina", GAL_CABINS.find(c => c[0] === galCab)[1]], ["Recorrido", GAL_STOPS.map(x => x.isla).join(" → ")]]
            : [["Resort", o.hotel.n + " · Cancún"], ["Ubicación", ZONES.find(z => z.id === zone).n], ["Vista", VIEWS3.find(v => v[0] === view)[1]], ["Estancia", `${noches} noches · ${rooms} habitación${rooms > 1 ? "es" : ""}`]];
    const reserve = () => armar({ ...o, items: o.items.concat(extras), tot: total }, { ...baseF, style: scene === "resort" ? "todo" : "boutique" }, s.ui.profile !== undefined ? s.ui.profile : "sofia", extras);
    /* ---- Galápagos: recorrido ---- */
    const legPt = (i, t) => { const a = GAL_STOPS[i], b = GAL_STOPS[i + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, cx = mx - dy / L * 50, cy = my + dx / L * 50, u = 1 - t; return { x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y, c: { x: cx, y: cy } }; };
    const placeYacht = p => { const el = yRef.current; if (!el)
        return; const c = camRef.current; el.style.transform = `translate3d(${p.x}px, ${p.y}px, 14px) rotateZ(${-c.rz}deg) rotateX(${-c.rx}deg)`; };
    useEffect(() => { if (scene === "galapagos")
        placeYacht(GAL_STOPS[day]); }); // mantiene el yate orientado a cámara
    const sail = useCallback((from, to, then) => {
        if (reducedMotion()) {
            setDay(to);
            placeYacht(GAL_STOPS[to]);
            then && then();
            return;
        }
        const t0 = performance.now(), dur = 2200;
        let raf;
        const step = now => { const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; placeYacht(legPt(from, e)); if (t < 1) {
            raf = requestAnimationFrame(step);
            legRef.current = raf;
        }
        else {
            setDay(to);
            then && then();
        } };
        raf = requestAnimationFrame(step);
        legRef.current = raf;
    }, []); // eslint-disable-line
    useEffect(() => () => cancelAnimationFrame(legRef.current), []);
    const playFrom = useCallback(i => { setPlaying(true); const next = k => { if (k >= GAL_STOPS.length - 1) {
        setPlaying(false);
        return;
    } sail(k, k + 1, () => { legRef.current = setTimeout(() => next(k + 1), 700); }); }; next(i); }, [sail]);
    const stop = () => { cancelAnimationFrame(legRef.current); clearTimeout(legRef.current); setPlaying(false); placeYacht(GAL_STOPS[day]); };
    const jump = i => { stop(); if (i === day)
        return; if (i === day + 1)
        sail(day, i);
    else {
        setDay(i);
        placeYacht(GAL_STOPS[i]);
    } };
    /* ---- escenas ---- */
    const camT = `rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg) scale(${sc})`;
    const deckZ = { 0: 0, 6: exploded ? 120 : 26, 9: exploded ? 230 : 50, 12: exploded ? 340 : 74 };
    const pickDeck = dk => { setDeck(dk.id); if (dk.id !== 0 && dk.id !== 12 && dk.id !== 6)
        setExploded(true); focus(dk.cam); if (dk.addon)
        setAddons(a => ({ ...a, [dk.addon.id]: true })); };
    const deckStyle = id => ({ transform: `translateZ(${deckZ[id]}px)` });
    const deckOutline = id => <path
        d={SHIP_D}
        style={{ fill: "var(--deck)", stroke: deck === id ? "#3B82F6" : "var(--deckLine)" }}
        strokeWidth={deck === id ? 2.5 : 1.2} />;
    const cruise = <React.Fragment>
        <Layer w={920} h={560} z={-24} className="sea">
            <svg width="920" height="560" aria-hidden="true">
                <rect width="920" height="560" style={{ fill: "var(--sea)" }} rx="18" />
                {[80, 160, 240, 320, 400, 480].map(y => <line
                    key={y}
                    x1="20"
                    y1={y}
                    x2="900"
                    y2={y}
                    style={{ stroke: "var(--seaLine)" }}
                    strokeDasharray="2 10" />)}
                <path
                    d="M150,90 Q60,260 90,440 Q280,520 470,470 Q700,360 770,120 Q460,40 150,90"
                    fill="none"
                    style={{ stroke: deck === 0 ? "#3B82F6" : "var(--txt)" }}
                    strokeWidth="2"
                    strokeDasharray="7 6"
                    opacity=".7" />
                {PORTS.map(([n, x, y]) => <g key={n}>
                    <circle
                        cx={x}
                        cy={y}
                        r="6"
                        style={{ fill: "var(--deck)", stroke: "var(--txt)" }}
                        strokeWidth="1.5" />
                    <text
                        x={x + 10}
                        y={y + 4}
                        fontSize="14"
                        fontWeight="600"
                        style={{ fill: "var(--txt)" }}>
                        {n}
                    </text>
                </g>)}
            </svg>
        </Layer>
        <Layer w={560} h={180} z={-12}>
            <div
                style={{ position: "absolute", inset: "30px 20px", borderRadius: 90, background: "var(--shadow)", filter: "blur(14px)" }} />
        </Layer>
        <Layer
            w={566}
            h={180}
            z={0}
            onClick={click(() => pickDeck(DECKS[3]))}
            label="Casco y ruta">
            <svg width="566" height="180" aria-hidden="true">
                <path
                    d={SHIP_D}
                    style={{ fill: "var(--hull)", stroke: deck === 0 ? "#3B82F6" : "var(--deckLine)" }}
                    strokeWidth="2" />
                <text x="40" y="100" fontSize="13" style={{ fill: "var(--txt)" }}>
                    Casco
                </text>
            </svg>
        </Layer>
        <Layer
            w={566}
            h={180}
            style={deckStyle(6)}
            onClick={click(() => pickDeck(DECKS[2]))}
            label="Cubierta 6, restaurantes y teatro">
            <svg width="566" height="180" aria-hidden="true">
                {deckOutline(6)}
                <rect
                    x="380"
                    y="52"
                    width="120"
                    height="76"
                    rx="6"
                    style={{ fill: "var(--hull)", stroke: "var(--deckLine)" }} />
                <text
                    x="398"
                    y="95"
                    fontSize="13"
                    fontWeight="600"
                    style={{ fill: "var(--txt)" }}>
                    Teatro
                </text>
                <rect
                    x="40"
                    y="52"
                    width="140"
                    height="76"
                    rx="6"
                    style={{ fill: "var(--hull)", stroke: "var(--deckLine)" }} />
                <text
                    x="52"
                    y="95"
                    fontSize="12.5"
                    fontWeight="600"
                    style={{ fill: "var(--txt)" }}>
                    Restaurante principal
                </text>
                <rect
                    x="200"
                    y="52"
                    width="160"
                    height="76"
                    rx="6"
                    style={{ fill: addons.cena ? "rgba(59,130,246,.25)" : "var(--hull)", stroke: "var(--deckLine)" }} />
                <text
                    x="212"
                    y="88"
                    fontSize="12.5"
                    fontWeight="600"
                    style={{ fill: "var(--txt)" }}>
                    Restaurantes de
                </text>
                <text
                    x="212"
                    y="104"
                    fontSize="12.5"
                    fontWeight="600"
                    style={{ fill: "var(--txt)" }}>
                    especialidad
                </text>
                <text x="40" y="24" fontSize="12" style={{ fill: "var(--txt)" }}>
                    Cubierta 6
                </text>
            </svg>
        </Layer>
        <Layer
            w={566}
            h={180}
            style={deckStyle(9)}
            onClick={click(() => pickDeck(DECKS[1]))}
            label="Cubierta 9, cabinas y suites">
            <svg width="566" height="180" aria-hidden="true">
                {deckOutline(9)}
                {Array.from({ length: 13 }, (_, i) => { const x = 40 + i * 28; const cat = i < 6 ? "vista" : "balcon"; return [0, 1].map(r => <rect
                    key={i + "-" + r}
                    x={x}
                    y={r ? 120 : 38}
                    width="24"
                    height="22"
                    rx="2"
                    style={{ fill: cabin === cat ? "rgba(59,130,246,.35)" : "var(--win)", stroke: "var(--deckLine)" }} />); })}
                {Array.from({ length: 11 }, (_, i) => <rect
                    key={"in" + i}
                    x={68 + i * 28}
                    y="72"
                    width="24"
                    height="36"
                    rx="2"
                    style={{ fill: cabin === "interior" ? "rgba(59,130,246,.35)" : "var(--hull)", stroke: "var(--deckLine)" }} />)}
                {Array.from({ length: 7 }, (_, i) => <line
                    key={"bl" + i}
                    x1={208 + i * 28}
                    y1="34"
                    x2={228 + i * 28}
                    y2="34"
                    style={{ stroke: "var(--txt)" }}
                    strokeWidth="1.5" />)}
                <text x="40" y="24" fontSize="12" style={{ fill: "var(--txt)" }}>
                    Cubierta 9
                </text>
            </svg>
        </Layer>
        <Layer
            w={566}
            h={180}
            style={deckStyle(12)}
            onClick={click(() => pickDeck(DECKS[0]))}
            label="Cubierta 12, sol y piscina">
            <svg width="566" height="180" aria-hidden="true">
                {deckOutline(12)}
                <rect
                    x="200"
                    y="60"
                    width="150"
                    height="60"
                    rx="14"
                    style={{ fill: "var(--seaLine)", stroke: "var(--deckLine)" }} />
                <text
                    x="244"
                    y="95"
                    fontSize="13"
                    fontWeight="600"
                    style={{ fill: "var(--txt)" }}>
                    Piscina
                </text>
                {Array.from({ length: 8 }, (_, i) => <rect
                    key={i}
                    x={50 + i * 16}
                    y="54"
                    width="10"
                    height="26"
                    rx="2"
                    style={{ fill: "var(--hull)", stroke: "var(--deckLine)" }} />)}
                {Array.from({ length: 8 }, (_, i) => <rect
                    key={"b" + i}
                    x={50 + i * 16}
                    y="100"
                    width="10"
                    height="26"
                    rx="2"
                    style={{ fill: "var(--hull)", stroke: "var(--deckLine)" }} />)}
                <rect
                    x="380"
                    y="62"
                    width="70"
                    height="56"
                    rx="6"
                    style={{ fill: addons.cabana ? "rgba(59,130,246,.28)" : "var(--hull)", stroke: "var(--deckLine)" }} />
                <text
                    x="388"
                    y="94"
                    fontSize="12"
                    fontWeight="600"
                    style={{ fill: "var(--txt)" }}>
                    Cabañas
                </text>
                <text x="40" y="24" fontSize="12" style={{ fill: "var(--txt)" }}>
                    Cubierta 12
                </text>
            </svg>
        </Layer>
        {exploded && DECKS.filter(d => d.id).map(dk => <Billboard key={dk.id} x={300} y={-40} z={deckZ[dk.id] + 6} cam={cam}>
            <div className="tag3d" style={{ transform: "translate(-50%,-100%)" }}>
                {dk.n}
                {" \u00B7 "}
                {dk.sub}
            </div>
        </Billboard>)}
    </React.Fragment>;
    const relief = (lvl, sc2, z) => <Layer key={lvl} w={900} h={560} z={z} style={{ pointerEvents: "none" }}>
        <svg width="900" height="560" aria-hidden="true">
            {ISLANDS.map(isl => <path
                key={isl.n}
                d={isl.d}
                transform={`translate(${isl.c[0] * (1 - sc2)} ${isl.c[1] * (1 - sc2)}) scale(${sc2})`}
                style={{ fill: `var(--land${lvl || ""})`, stroke: "var(--deckLine)" }}
                strokeWidth={1 / sc2} />)}
        </svg>
    </Layer>;
    const legsD = GAL_STOPS.slice(0, -1).map((a, i) => { const p = legPt(i, 0.5).c, b = GAL_STOPS[i + 1]; return `M${a.x},${a.y} Q${p.x},${p.y} ${b.x},${b.y}`; }).join(" ");
    const gal = <React.Fragment>
        <Layer w={940} h={600} z={-2}>
            <svg width="940" height="600" aria-hidden="true">
                <rect width="940" height="600" rx="18" style={{ fill: "var(--sea)" }} />
                {[100, 200, 300, 400, 500].map(y => <line
                    key={y}
                    x1="20"
                    y1={y}
                    x2="920"
                    y2={y}
                    style={{ stroke: "var(--seaLine)" }}
                    strokeDasharray="2 10" />)}
            </svg>
        </Layer>
        {relief("", 1, 0)}
        {relief(2, 0.74, 10)}
        {relief(3, 0.46, 20)}
        <Layer w={900} h={560} z={3} style={{ pointerEvents: "none" }}>
            <svg width="900" height="560" aria-hidden="true">
                <path
                    d={legsD}
                    fill="none"
                    style={{ stroke: "var(--txt)" }}
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    opacity=".55" />
                {GAL_STOPS.slice(0, day).map((a, i) => { const p = legPt(i, 0.5).c, b = GAL_STOPS[i + 1]; return (
                    <path
                        key={i}
                        d={`M${a.x},${a.y} Q${p.x},${p.y} ${b.x},${b.y}`}
                        fill="none"
                        stroke="#3B82F6"
                        strokeWidth="3" />
                ); })}
                {ISLANDS.map(isl => <text
                    key={isl.n}
                    x={isl.c[0]}
                    y={isl.c[1] + 4}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="600"
                    style={{ fill: "var(--txt)" }}
                    opacity=".75">
                    {isl.n}
                </text>)}
            </svg>
        </Layer>
        {GAL_STOPS.map((st, i) => i < 4 && <Billboard key={i} x={st.x - 450} y={st.y - 280} z={28} cam={cam}>
            <button
                onClick={click(() => jump(i))}
                className="pin3d"
                aria-label={`Día ${i + 1}: ${st.isla}`}
                data-on={day === i || (i === 0 && day === 4) ? "1" : "0"}>
                <span className="tn">
                    {i === 0 ? "1·5" : i + 1}
                </span>
            </button>
            <span className="stem3d" />
        </Billboard>)}
        <div
            ref={yRef}
            className="pl"
            style={{ left: -450, top: -280, width: 0, height: 0, transition: "none" }}
            aria-hidden="true">
            <div className="yacht3d">
                <svg width="30" height="18" viewBox="0 0 30 18">
                    <path d="M2 11h26l-4 6H6z" fill="#14140F" />
                    <path d="M8 11V6h10l4 5" fill="#FFFFFF" stroke="#14140F" strokeWidth="1.4" />
                    <path d="M12 6V1" stroke="#14140F" strokeWidth="1.4" />
                </svg>
            </div>
        </div>
    </React.Fragment>;
    const zsel = id => zone === id;
    const pickZone = z => { setZone(z.id); focus(z.cam); };
    const resort = <React.Fragment>
        <Layer w={820} h={520} z={-2}>
            <svg width="820" height="520" aria-hidden="true">
                <rect width="820" height="520" rx="18" style={{ fill: "var(--land2)" }} />
                <rect width="820" height="150" rx="18" style={{ fill: "var(--sea)" }} />
                <rect y="130" width="820" height="20" style={{ fill: "var(--sea)" }} />
                {[40, 80, 120].map(y => <line
                    key={y}
                    x1="20"
                    y1={y}
                    x2="800"
                    y2={y}
                    style={{ stroke: "var(--seaLine)" }}
                    strokeDasharray="2 10" />)}
                <rect y="150" width="820" height="56" style={{ fill: "var(--land)" }} />
                <text x="24" y="182" fontSize="13" style={{ fill: "var(--txt)" }} opacity=".7">
                    Playa
                </text>
                <text x="24" y="40" fontSize="13" style={{ fill: "var(--txt)" }} opacity=".7">
                    Mar Caribe
                </text>
                <path
                    d="M40,470 L780,470"
                    style={{ stroke: "var(--deckLine)" }}
                    strokeDasharray="5 6" />
                <text x="40" y="495" fontSize="12" style={{ fill: "var(--txt)" }} opacity=".6">
                    Acceso y lobby
                </text>
                <rect
                    x="250"
                    y="250"
                    width="240"
                    height="62"
                    rx="10"
                    style={{ fill: "var(--seaLine)", stroke: zsel("piscina") ? "#3B82F6" : "var(--deckLine)" }}
                    strokeWidth={zsel("piscina") ? 3 : 1} />
                <text
                    x="370"
                    y="286"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="600"
                    style={{ fill: "var(--txt)" }}>
                    Piscina infinita
                </text>
            </svg>
        </Layer>
        <div className="pl" style={{ left: -410, top: -260, width: 820, height: 520 }}>
            {Array.from({ length: 6 }, (_, i) => <Box
                key={i}
                x={70 + i * 100}
                y={190}
                w={64}
                d={44}
                h={26}
                sel={zsel("villas")}
                onClick={click(() => pickZone(ZONES[0]))}
                label="Villas frente al mar"
                win={true} />)}
            <Box
                x={560}
                y={330}
                w={190}
                d={100}
                h={120}
                sel={zsel("boutique")}
                onClick={click(() => pickZone(ZONES[1]))}
                label="Edificio Boutique"
                win={true} />
            <Box
                x={290}
                y={330}
                w={160}
                d={56}
                h={22}
                sel={zsel("piscina")}
                onClick={click(() => pickZone(ZONES[2]))}
                label="Club de playa"
                win={true} />
            <div
                className="pl"
                role="button"
                tabIndex={0}
                aria-label="Piscina infinita y Club de playa"
                onClick={click(() => pickZone(ZONES[2]))}
                style={{ left: 250, top: 250, width: 240, height: 62, transform: "translateZ(2px)" }} />
        </div>
        {ZONES.map((z, i) => { const p = [[-80, -80, 60], [245, 120, 150], [-40, 100, 60]][i]; return (
            <Billboard key={z.id} x={p[0]} y={p[1]} z={p[2]} cam={cam}>
                <button
                    className="pin3d wide"
                    data-on={zsel(z.id) ? "1" : "0"}
                    onClick={click(() => pickZone(z))}>
                    {z.n}
                </button>
                <span className="stem3d" />
            </Billboard>
        ); })}
    </React.Fragment>;
    return (
        <div>
            <div
                className="px-6 md:px-8 pt-8 pb-5 sf bb flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="ed text-3xl md:text-4xl">
                        Recorre tu viaje antes de reservar
                    </h1>
                    <p className="mut mt-2 text-base" style={{ maxWidth: "62ch" }}>
                        Gira la maqueta arrastrando, toca una zona para verla de cerca y arma tu configuración. El precio se actualiza al instante.
                    </p>
                </div>
                <div className="seg" role="tablist" aria-label="Experiencia 3D">
                    <SegPill />
                    {Object.entries(SCENES).map(([k, x]) => <button
                        key={k}
                        role="tab"
                        aria-selected={scene === k}
                        aria-pressed={scene === k}
                        onClick={() => dispatch({ type: "UI", ui: { scene: k, sceneDest: x.dest } })}
                        style={{ padding: "7px 14px" }}>
                        {x.n}
                    </button>)}
                </div>
            </div>
            <div className="p-6 md:p-8 x3d">
                <div className="flex flex-col gap-4 min-w-0">
                    <div className="sf bd rounded-lg overflow-hidden">
                        <div className="px-3 py-2 bb flex flex-wrap items-center gap-2">
                            <div className="seg" role="group" aria-label={"C\u00E1mara"}>
                                <button onClick={() => focus({ rx: 56, rz: -32 })}>
                                    Isométrica
                                </button>
                                <button onClick={() => focus({ rx: 0, rz: 0 })}>
                                    Superior
                                </button>
                                <button aria-pressed={auto} onClick={() => setAuto(a => !a)}>
                                    Auto-rotar
                                </button>
                                <button onClick={() => { focus(CAM0[scene]); setExploded(false); }}>
                                    Reiniciar
                                </button>
                            </div>
                            <div className="seg ml-auto" role="group" aria-label="Ambiente">
                                <SegPill />
                                {AMBS.map(([k, l]) => <button key={k} aria-pressed={amb === k} onClick={() => setAmb(k)}>
                                    {l}
                                </button>)}
                            </div>
                        </div>
                        <div
                            ref={stageRef}
                            className={"s3d amb-" + amb + (drag.current && moved.current ? " drag" : "")}
                            onPointerDown={onDown}
                            onPointerMove={onMove}
                            onPointerUp={onUp}
                            onPointerCancel={onUp}
                            onPointerLeave={() => { if (drag.current)
                                    onUp(); }}
                            aria-label={`Maqueta 3D de ${SCENES[scene].n}. Arrastra para girar.`}
                            role="application">
                            <div
                                key={scene}
                                className={"cam" + (live ? " live" : "")}
                                style={{ transform: camT }}>
                                {scene === "crucero" ? cruise : scene === "galapagos" ? gal : resort}
                            </div>
                            <div
                                className="absolute text-xs px-2 py-1 rounded hint3d"
                                style={{ left: 12, bottom: 12 }}>
                                Arrastra para girar · toca una zona
                            </div>
                            {scene === "crucero" && <button
                                className="b2 absolute"
                                style={{ right: 12, bottom: 12 }}
                                aria-pressed={exploded}
                                onClick={() => { setExploded(x => !x); focus({ rx: 62, rz: -30 }); }}>
                                {exploded ? "Juntar cubiertas" : "Separar cubiertas"}
                            </button>}
                        </div>
                    </div>
                    {scene === "crucero" && <div className="grid gap-4 md:grid-cols-2">
                        <div className="sf bd rounded-lg overflow-hidden">
                            <div className="px-4 py-2.5 bb text-sm font-semibold">
                                Cubiertas
                            </div>
                            <ul className="dv">
                                {DECKS.map(dk => <li key={dk.id}>
                                    <button
                                        onClick={() => pickDeck(dk)}
                                        className={"w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 " + (deck === dk.id ? "sb" : "hv")}>
                                        <span>
                                            <span className="text-sm font-medium">
                                                {dk.n}
                                            </span>
                                            <span className="block text-xs mut">
                                                {dk.sub}
                                            </span>
                                        </span>
                                        {dk.addon && <span className="text-xs mut whitespace-nowrap">
                                            {addons[dk.addon.id] ? "Añadido" : "+" + fmt(dk.addon.price) + (dk.addon.per === "persona" ? " p/p" : "")}
                                        </span>}
                                    </button>
                                </li>)}
                            </ul>
                        </div>
                        <div className="sf bd rounded-lg overflow-hidden">
                            <div className="px-4 py-2.5 bb text-sm font-semibold">
                                Categoría de cabina
                            </div>
                            <ul className="dv">
                                {CABINS.map(([k, l, h]) => { const p = explorePkg("crucero", baseF, h); return (
                                    <li key={k}>
                                        <button
                                            onClick={() => { setCabin(k); setDeck(9); setExploded(true); focus({ rx: 58, rz: k === "interior" ? -10 : k === "vista" ? -48 : 30 }); }}
                                            className={"w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 " + (cabin === k ? "sb" : "hv")}
                                            aria-pressed={cabin === k}>
                                            <span className="text-sm font-medium">
                                                {l}
                                            </span>
                                            <span className="tn text-sm">
                                                {fmt(p.pp)}
                                                {" "}
                                                <span className="text-xs mut">
                                                    p/p
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ); })}
                            </ul>
                        </div>
                    </div>}
                    {scene === "galapagos" && <div className="sf bd rounded-lg overflow-hidden">
                        <div className="px-4 py-3 bb flex flex-wrap items-center gap-3">
                            <button
                                className="b1"
                                onClick={() => playing ? stop() : playFrom(day >= 4 ? (setDay(0), placeYacht(GAL_STOPS[0]), 0) : day)}>
                                {playing ? <Pause size={14} /> : <Play size={14} />}
                                {playing ? "Pausar" : "Reproducir recorrido"}
                            </button>
                            <ol
                                className="flex-1 grid grid-cols-5 gap-1"
                                aria-label={"D\u00EDas del recorrido"}>
                                {GAL_STOPS.map((st, i) => <li key={i}>
                                    <button
                                        onClick={() => jump(i)}
                                        aria-current={day === i ? "step" : undefined}
                                        className={"w-full rounded-md px-2 py-1.5 text-left " + (day === i ? "inkbg" : i < day ? "sb" : "hv bd")}
                                        style={{ transition: "background-color .3s cubic-bezier(.22,1,.36,1)" }}>
                                        <span className="block text-xs" style={{ opacity: .75 }}>
                                            {"D\u00EDa "}
                                            <span className="tn">
                                                {i + 1}
                                            </span>
                                        </span>
                                        <span className="block text-sm font-medium truncate">
                                            {st.isla}
                                        </span>
                                    </button>
                                </li>)}
                            </ol>
                        </div>
                        <div key={day} className="vin px-4 py-3 grid gap-3 md:grid-cols-3">
                            <div className="md:col-span-2">
                                <div className="text-sm font-semibold">
                                    {"D\u00EDa "}
                                    <span className="tn">
                                        {day + 1}
                                    </span>
                                    {" \u00B7 "}
                                    {GAL_STOPS[day].t}
                                </div>
                                <p className="text-sm mut mt-0.5">
                                    {GAL_STOPS[day].d}
                                </p>
                            </div>
                            <div>
                                <div className="text-xs mut">
                                    Avistamientos
                                </div>
                                <ul className="text-sm mt-0.5">
                                    {GAL_STOPS[day].av.map(a => <li key={a}>
                                        {a}
                                    </li>)}
                                </ul>
                            </div>
                        </div>
                    </div>}
                    {scene === "resort" && <div className="grid gap-4 md:grid-cols-3">
                        {ZONES.map(z => <button
                            key={z.id}
                            onClick={() => pickZone(z)}
                            aria-pressed={zone === z.id}
                            className={"sf bd rounded-lg p-4 text-left " + (zone === z.id ? "" : "hv")}
                            style={zone === z.id ? { boxShadow: "inset 0 0 0 1.5px #14140F" } : null}>
                            <div className="text-sm font-semibold">
                                {z.n}
                            </div>
                            <div className="text-xs mut mt-0.5">
                                {z.sub}
                            </div>
                            <div className="text-sm mt-2">
                                <span className="tn">
                                    +
                                    {fmt(z.delta)}
                                </span>
                                {" "}
                                <span className="text-xs mut">
                                    por noche
                                </span>
                            </div>
                        </button>)}
                    </div>}
                </div>
                <aside className="sf bd rounded-lg flex flex-col">
                    <div className="px-5 pt-5 pb-3 bb">
                        <div className="lbl">
                            Tu configuración
                        </div>
                        <div className="ed text-2xl mt-1">
                            {SCENES[scene].n}
                        </div>
                    </div>
                    <dl className="px-5 py-3 flex flex-col gap-2 text-sm bb">
                        {config.map(([k, v], i) => <div key={k + i} className="flex justify-between gap-3">
                            <dt className="mut shrink-0">
                                {k}
                            </dt>
                            <dd className="font-medium text-right">
                                {v}
                            </dd>
                        </div>)}
                    </dl>
                    <div className="px-5 py-3 flex flex-col gap-2 bb">
                        <Stepper
                            label="Adultos"
                            value={F.ad}
                            min={1}
                            max={6}
                            onChange={v => setF(f => ({ ...f, ad: v }))} />
                        <Stepper
                            label={"Ni\u00F1os"}
                            value={F.ni}
                            min={0}
                            max={4}
                            onChange={v => setF(f => ({ ...f, ni: v }))} />
                        {scene === "galapagos" && <div className="seg mt-1" role="group" aria-label="Cabina del yate">
                            <SegPill />
                            {GAL_CABINS.map(([k, l]) => <button key={k} aria-pressed={galCab === k} onClick={() => setGalCab(k)}>
                                {l.replace("Cabina ", "")}
                            </button>)}
                        </div>}
                        {scene === "resort" && <div className="seg mt-1" role="group" aria-label="Tipo de vista">
                            <SegPill />
                            {VIEWS3.map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>
                                {l}
                            </button>)}
                        </div>}
                        {scene === "crucero" && DECKS.filter(d => d.addon).map(dk => <label key={dk.id} className="flex items-center justify-between gap-2 text-sm">
                            <span className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={!!addons[dk.addon.id]}
                                    onChange={e => setAddons(a => ({ ...a, [dk.addon.id]: e.target.checked }))}
                                    style={{ accentColor: "#14140F" }} />
                                {dk.addon.n}
                            </span>
                            <span className="tn mut text-xs">
                                +
                                {fmt(dk.addon.per === "persona" ? dk.addon.price * pax : dk.addon.price)}
                            </span>
                        </label>)}
                    </div>
                    <div className="px-5 py-3 flex flex-col gap-1.5 text-sm bb">
                        <div className="lbl mb-1">
                            Desglose de tarifa
                        </div>
                        {[["Vuelos desde Quito", lineBy("vuelo").sellPrice], [scene === "crucero" ? "Crucero y cabina" : scene === "galapagos" ? "Yate y pensión completa" : "Hotel", lineBy("hotel").sellPrice], ...(extras.length ? [["Mejoras elegidas", extraSum]] : []), ["Traslados", lineBy("traslados").sellPrice], ["Seguro de viaje", lineBy("seguro").sellPrice]].map(([l, v]) => <div key={l} className="flex justify-between gap-3">
                            <span className="mut">
                                {l}
                            </span>
                            <span className="tn">
                                {fmt(v)}
                            </span>
                        </div>)}
                        <div className="flex justify-between gap-3 bt pt-2 mt-1">
                            <span className="font-semibold">
                                Total
                            </span>
                            <span className="text-xl font-semibold">
                                <AN v={total} f={fmt} />
                            </span>
                        </div>
                        <div className="flex justify-between gap-3 text-xs mut">
                            <span>
                                <span className="tn">
                                    {pax}
                                </span>
                                {" viajeros \u00B7 "}
                                <span className="tn">
                                    {noches}
                                </span>
                                {" noches"}
                            </span>
                            <span>
                                <AN v={Math.round(total / pax)} f={fmt} />
                                {" por persona"}
                            </span>
                        </div>
                    </div>
                    <div className="px-5 py-3 text-sm flex flex-col gap-1.5">
                        <div className="flex gap-2">
                            <Check size={15} color={SEM.ok} style={{ marginTop: 2 }} />
                            <span>
                                {"Cancelaci\u00F3n gratuita hasta "}
                                <span className="tn">
                                    {o.par.cancel}
                                </span>
                                {" d\u00EDas antes de la salida."}
                            </span>
                        </div>
                        <div className="flex gap-2">
                            <Check size={15} color={SEM.ok} style={{ marginTop: 2 }} />
                            <span>
                                {"Reservas con "}
                                <span className="tn">
                                    {fmt(total * 0.3)}
                                </span>
                                ; el saldo se paga hasta 30 días antes.
                            </span>
                        </div>
                    </div>
                    <div className="px-5 pb-5 mt-auto flex flex-col gap-2">
                        <button className="b1 justify-center py-2.5" onClick={reserve}>
                            <MessageSquare size={14} />
                            Reservar esta configuración
                        </button>
                        <button className="b2 justify-center" onClick={() => go("explorar")}>
                            Volver a Explorar y Cotizar
                        </button>
                    </div>
                </aside>
            </div>
        </div>
    );
}
/* ================= DASHBOARD (administración) ================= */
const TABS = [
    { id: "operaciones", label: "Operaciones", title: "Operaciones" },
    { id: "call-center", label: "Call Center", title: "Call Center" },
    { id: "pagos", label: "Pagos y SRI", title: "Pagos y SRI" },
    { id: "comisiones", label: "Comisiones", title: "Comisiones" },
    { id: "sistemas", label: "Conexión de sistemas", title: "Conexión de sistemas" },
];
function SistemasView() {
    return (
        <div>
            <ViewHead
                title={"C\u00F3mo se conectan los agentes con el ERP"}
                lead={"Cada agente trabaja sobre los mismos clientes y viajes. Las acciones que mueven dinero o datos del cliente esperan la aprobaci\u00F3n del equipo."} />
            <div className="p-6 md:p-8">
                <Topology />
            </div>
        </div>
    );
}
function DashboardView({ tab, setTab, active }) {
    const bar = useRef(null), btns = useRef({});
    const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
    const measure = useCallback(() => { const b = btns.current[tab], r = bar.current; if (!b || !r)
        return; setPill({ left: b.offsetLeft, width: b.offsetWidth, ready: true }); }, [tab]);
    useEffect(() => { measure(); }, [measure, active]);
    useEffect(() => { const r = bar.current; if (!r || typeof ResizeObserver === "undefined")
        return; const ro = new ResizeObserver(() => measure()); ro.observe(r); return () => ro.disconnect(); }, [measure]);
    const onKey = e => { const i = TABS.findIndex(t => t.id === tab); if (e.key === "ArrowRight") {
        e.preventDefault();
        setTab(TABS[(i + 1) % TABS.length].id);
    }
    else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setTab(TABS[(i - 1 + TABS.length) % TABS.length].id);
    } };
    const panels = { operaciones: <MapaView active={active && tab === "operaciones"} />, "call-center": <CallView />, pagos: <PagosView />, comisiones: <ComisionesView />, sistemas: <SistemasView /> };
    return (
        <div>
            <div
                className="sticky top-0 z-10 sf bb px-4 md:px-6 py-2 flex items-center gap-3 overflow-x-auto scr">
                <span className="text-xs mut whitespace-nowrap hidden md:inline">
                    Dashboard
                </span>
                <div
                    ref={bar}
                    role="tablist"
                    aria-label="Secciones del dashboard"
                    onKeyDown={onKey}
                    className="relative inline-flex items-center rounded-lg p-1 sb"
                    style={{ gap: 2 }}>
                    <span
                        aria-hidden="true"
                        className="absolute rounded-md"
                        style={{ top: 4, bottom: 4, left: pill.left, width: pill.width, background: "#FFFFFF", boxShadow: "0 0 0 1px #D2D2C8", opacity: pill.ready ? 1 : 0, transition: "left .24s cubic-bezier(.22,1,.36,1), width .24s cubic-bezier(.22,1,.36,1)" }} />
                    {TABS.map(t => <button
                        key={t.id}
                        ref={el => { btns.current[t.id] = el; }}
                        role="tab"
                        aria-selected={tab === t.id}
                        tabIndex={tab === t.id ? 0 : -1}
                        onClick={() => setTab(t.id)}
                        className={"relative px-3 py-1.5 text-sm whitespace-nowrap rounded-md " + (tab === t.id ? "ink font-semibold" : "mut")}
                        style={{ transition: "color .15s cubic-bezier(.22,1,.36,1)", zIndex: 1 }}>
                        {t.label}
                    </button>)}
                </div>
            </div>
            {TABS.map(t => <div
                key={t.id}
                role="tabpanel"
                aria-label={t.label}
                hidden={t.id !== tab}
                className="vin">
                {panels[t.id]}
            </div>)}
        </div>
    );
}
/* ================= PANEL: EXPEDIENTE + BITÁCORA ================= */
const AGENT_NAME = { "erp-core": "ERP", "web-buscador": "Buscador web", "kiosco-uio": "Kiosco UIO", callcenter: "Call Center", bancos: "Bancos", rewards: "Comisiones", concierge: "Concierge" };
const agentName = id => AGENT_NAME[id] || id;
const KIND_NAME = { read: "Consulta", write: "Acción" };
const HITL = { prepared: ["Preparado", "warn"], confirmed: ["Confirmado", "act"], accepted: ["Aceptado", "ok"] };
function AuditRow({ a, pulse }) {
    return (
        <li className={(pulse && a.live ? "lognew " : "fi ") + "px-5 py-2.5"}>
            <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2">
                    <span className="font-semibold ink">
                        {agentName(a.agent)}
                    </span>
                    <span className="bd rounded px-1.5 mut" style={{ fontSize: 11 }}>
                        {KIND_NAME[a.type]}
                    </span>
                </span>
                <span className="nm mut">
                    {a.ts}
                </span>
            </div>
            <div className="text-sm mt-0.5">
                {a.summary}
            </div>
            <div className="mt-1">
                <Status k={HITL[a.hitl][1]}>
                    {HITL[a.hitl][0]}
                </Status>
            </div>
        </li>
    );
}
function SidePanel() {
    const { state: s, setExp, go, setFocus } = useStore();
    const c = s.ui.exp && clientOf(s, s.ui.exp);
    const trips = c ? s.trips.filter(t => t.clientId === c.id) : [];
    const dest = c && (c.kind === "prospecto" ? "call-center" : c.kind === "corporativo" ? "pagos" : "concierge");
    return (
        <div className="flex flex-col h-full" style={{ width: 340 }}>
            {c && <div className="bb fi overflow-y-auto scr" style={{ maxHeight: "58%" }}>
                <div className="px-5 py-3 flex items-center justify-between bb">
                    <span className="lbl flex items-center gap-1.5">
                        <FolderOpen size={14} />
                        Expediente
                    </span>
                    <button
                        onClick={() => setExp(null)}
                        aria-label="Cerrar expediente"
                        className="mut hv rounded p-1">
                        <X size={14} />
                    </button>
                </div>
                <div className="px-5 pt-3">
                    <div className="ed text-xl">
                        {c.name}
                    </div>
                    <div className="text-xs mut">
                        {c.city}
                        {" \u00B7 "}
                        {c.source}
                        {c.points ? <React.Fragment>
                            {" \u00B7 "}
                            <span className="tn">
                                {c.points.toLocaleString("es-EC").replace(/,/g, ".")}
                            </span>
                            {" puntos"}
                        </React.Fragment> : null}
                    </div>
                </div>
                <div className="px-5 py-2">
                    <KV
                        rows={[["Prefiere", c.prefs], ["Viaja con", c.travelsWith], ["Asesor", s.sellers.find(x => x.id === c.seller).n]]} />
                </div>
                {trips.map(t => {
                    const tot = tTotal(t);
                    return (
                        <div key={t.pnr} className="px-5 py-3 bt">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm">
                                    <span className="nm">
                                        {t.pnr}
                                    </span>
                                    {" \u00B7 "}
                                    <span className="nm">
                                        {route(t)}
                                    </span>
                                </span>
                                <TripStatus st={t.status} />
                            </div>
                            {t.lineItems.length ? <React.Fragment>
                                <table className="w-full text-xs mt-2">
                                    <thead>
                                        <tr className="mut">
                                            <th className="text-left font-medium pb-1">
                                                Partida · proveedor
                                            </th>
                                            <th className="text-right font-medium pb-1">
                                                Venta
                                            </th>
                                            <th className="text-right font-medium pb-1">
                                                Margen
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {t.lineItems.map(l => <tr key={l.id} className="bt">
                                            <td className="py-1.5 pr-2">
                                                <span className="flex items-center gap-1.5">
                                                    <Dot k={PARITY[l.rateParity][1]} size={6} />
                                                    <span className="font-medium">
                                                        {l.supplier}
                                                    </span>
                                                </span>
                                                <span className="mut">
                                                    {l.desc}
                                                </span>
                                            </td>
                                            <td className="text-right tn align-top py-1.5">
                                                {fmt(l.sellPrice)}
                                            </td>
                                            <td className="text-right tn align-top py-1.5">
                                                {l.marginPct}
                                                %
                                            </td>
                                        </tr>)}
                                    </tbody>
                                </table>
                                <div className="flex justify-between text-xs mt-2 pt-2 bt">
                                    <span className="mut">
                                        Total · pagado · saldo
                                    </span>
                                    <span className="tn font-medium">
                                        {fmt(tot)}
                                        {" \u00B7 "}
                                        {fmt(paidOf(s, t.pnr))}
                                        {" \u00B7 "}
                                        {fmt(balOf(s, t))}
                                    </span>
                                </div>
                            </React.Fragment>
                                : <div className="text-xs mut mt-1">
                                {"Sin cotizar todav\u00EDa \u00B7 inter\u00E9s "}
                                {DEST[t.destKey].n}
                            </div>}
                        </div>
                    );
                })}
                <div className="px-5 py-3 bt">
                    <button
                        className="b1"
                        onClick={() => { if (dest === "concierge")
                                setFocus(c.id); go(dest); }}>
                        {dest === "concierge" ? "Abrir en Concierge" : dest === "pagos" ? "Ver en Pagos" : "Ver llamada"}
                        <ArrowRight size={14} />
                    </button>
                </div>
            </div>}
            <div className="px-5 py-3 bb flex items-center justify-between">
                <span className="text-sm font-semibold">
                    Actividad de agentes
                </span>
                <span className="text-xs mut">
                    <span className="tn">
                        {s.auditLog.length}
                    </span>
                    {" acciones"}
                </span>
            </div>
            <ol className="flex-1 overflow-y-auto scr dv">
                {s.auditLog.map(a => <AuditRow key={a.id} a={a} pulse={true} />)}
            </ol>
        </div>
    );
}
/* ================= PALETA DE COMANDOS ================= */
function Palette({ onClose, items }) {
    const [q, setQ] = useState("");
    const [act, setAct] = useState(0);
    const inRef = useRef(null);
    const listRef = useRef(null);
    const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const list = items.filter(it => !q || norm(it.label + " " + it.group + " " + (it.hint || "")).includes(norm(q)));
    useEffect(() => { inRef.current && inRef.current.focus(); }, []);
    useEffect(() => { setAct(0); }, [q]);
    useEffect(() => { const el = listRef.current && listRef.current.querySelector('[data-act="1"]'); if (el)
        el.scrollIntoView({ block: "nearest" }); }, [act]);
    const run = it => { onClose(); it.run(); };
    const key = e => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setAct(a => Math.min(list.length - 1, a + 1));
        }
        else if (e.key === "ArrowUp") {
            e.preventDefault();
            setAct(a => Math.max(0, a - 1));
        }
        else if (e.key === "Enter") {
            e.preventDefault();
            list[act] && run(list[act]);
        }
        else if (e.key === "Escape") {
            e.preventDefault();
            onClose();
        }
    };
    let lastG = null;
    return (
        <div
            className="fixed inset-0 z-50 flex justify-center px-4"
            style={{ background: "rgba(20,20,15,0.4)", backdropFilter: "blur(2px)", WebkitBackdropFilter: "blur(2px)", paddingTop: "14vh" }}
            onMouseDown={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Paleta de comandos"
                className="rounded-xl w-full overflow-hidden flex flex-col fi"
                style={{ maxWidth: 580, maxHeight: "62vh", background: "#FFFFFF", boxShadow: "0 0 0 1px rgba(20,20,15,.08), 0 18px 48px -12px rgba(20,20,15,.35)" }}
                onMouseDown={e => e.stopPropagation()}>
                <div
                    className="flex items-center gap-3 bb"
                    style={{ padding: "0 16px 0 18px", background: "#FFFFFF" }}>
                    <Search size={18} className="mut" />
                    <input
                        ref={inRef}
                        value={q}
                        onChange={e => setQ(e.target.value)}
                        onKeyDown={key}
                        placeholder={"Ir a una vista o abrir un expediente\u2026"}
                        className="pal-in flex-1 text-base ink"
                        style={{ padding: "16px 0", minWidth: 0, fontFamily: "inherit" }}
                        aria-label="Buscar comando"
                        role="combobox"
                        aria-expanded="true"
                        aria-controls="pal-list"
                        aria-activedescendant={list[act] ? "pal-" + list[act].id : undefined} />
                    <span className="kbd">
                        esc
                    </span>
                </div>
                <ul
                    id="pal-list"
                    ref={listRef}
                    role="listbox"
                    className="overflow-y-auto scr py-1"
                    style={{ background: "#FFFFFF" }}>
                    {list.length === 0 && <li className="px-4 py-6 text-sm mut text-center">
                        Sin resultados para «
                        {q}
                        ».
                    </li>}
                    {list.map((it, i) => {
                        const head = it.group !== lastG;
                        lastG = it.group;
                        const Ic = it.icon;
                        return (
                            <React.Fragment key={it.id}>
                                {head && <li className="px-4 pt-3 pb-1 text-xs mut" role="presentation">
                                    {it.group}
                                </li>}
                                <li
                                    id={"pal-" + it.id}
                                    role="option"
                                    aria-selected={i === act}
                                    data-act={i === act ? "1" : "0"}
                                    onMouseMove={() => setAct(i)}
                                    onClick={() => run(it)}
                                    className={"mx-1.5 px-3 py-2 rounded-md flex items-center gap-3 cursor-pointer text-sm " + (i === act ? "sb" : "")}>
                                    <Ic size={16} className={i === act ? "ink" : "mut"} />
                                    <span className="flex-1 font-medium">
                                        {it.label}
                                    </span>
                                    {it.hint && <span className="text-xs mut">
                                        {it.hint}
                                    </span>}
                                    {i === act && <CornerDownLeft size={14} className="mut" />}
                                </li>
                            </React.Fragment>
                        );
                    })}
                </ul>
                <div className="bt px-4 py-2 flex gap-4 text-xs mut sb">
                    <span>
                        <span className="kbd">
                            ↑
                        </span>
                        {" "}
                        <span className="kbd">
                            ↓
                        </span>
                        {" navegar"}
                    </span>
                    <span>
                        <span className="kbd">
                            ↵
                        </span>
                        {" abrir"}
                    </span>
                    <span>
                        <span className="kbd">
                            esc
                        </span>
                        {" cerrar"}
                    </span>
                </div>
            </div>
        </div>
    );
}
/* ================= APP ================= */
const ALIAS = { mapa: "operaciones", web: "explorar", topologia: "sistemas" };
const CLIENT_VIEWS = ["explorar", "explorar-3d", "concierge", "kiosco"];
function parseRoute(h) {
    h = ALIAS[h] || h;
    if (TABS.some(t => t.id === h))
        return { view: "dashboard", tab: h };
    if (VIEWS.some(v => v.id === h))
        return { view: h, tab: null };
    return { view: "explorar", tab: null };
}
function App() {
    const initRoute = () => { try {
        return parseRoute(window.location.hash.slice(1));
    }
    catch (e) {
        return { view: "explorar", tab: null };
    } };
    const [state, dispatch] = useReducer(reducer, INITIAL);
    const [route, setRoute] = useState(initRoute);
    const routeRef = useRef(route);
    const tabRef = useRef(route.tab || "operaciones");
    const view = route.view;
    const [tab, setTabS] = useState(() => { const t = initRoute().tab || "operaciones"; return t; });
    const [panel, setPanel] = useState(() => initRoute().view === "dashboard" && (typeof window === "undefined" || window.innerWidth > 1280));
    const [pal, setPal] = useState(false);
    const [toastMsg, setToastMsg] = useState(null);
    const [aiOn, setAiOn] = useState(false);
    const tRef = useRef(null);
    const mainRef = useRef(null);
    const toast = useCallback((m, k = "ok") => { setToastMsg({ text: m, id: uid(), k }); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToastMsg(null), 3500); }, []);
    const applyRoute = useCallback((r, fromHash) => {
        const prev = routeRef.current;
        if (prev.view !== r.view) {
            if (r.view === "dashboard")
                setPanel(typeof window === "undefined" || window.innerWidth > 1100);
            else if (prev.view === "dashboard")
                setPanel(false);
        }
        routeRef.current = r;
        setRoute(r);
        if (r.tab) {
            setTabS(r.tab);
            tabRef.current = r.tab;
        }
        if (mainRef.current)
            mainRef.current.scrollTo(0, 0);
        if (!fromHash) {
            try {
                window.location.hash = r.view === "dashboard" ? (r.tab || tabRef.current) : r.view;
            }
            catch (e) { }
        }
    }, []);
    const go = useCallback(id => { const r = id === "dashboard" ? { view: "dashboard", tab: null } : parseRoute(id); applyRoute(r.view === "dashboard" && !r.tab ? { view: "dashboard", tab: null } : r); }, [applyRoute]);
    const setTab = useCallback(t => applyRoute({ view: "dashboard", tab: t }), [applyRoute]);
    const setFocus = useCallback(id => dispatch({ type: "UI", ui: { focus: id } }), []);
    const setExp = useCallback(id => dispatch({ type: "UI", ui: { exp: id } }), []);
    const openExp = useCallback(id => { dispatch({ type: "UI", ui: { exp: id } }); setPanel(true); }, []);
    useEffect(() => { initAI(setAiOn); }, []);
    useEffect(() => { if (mainRef.current)
        mainRef.current.scrollTo(0, 0); }, [view, tab]);
    useEffect(() => { const f = () => applyRoute(parseRoute(window.location.hash.slice(1)), true); window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, [applyRoute]);
    useEffect(() => {
        const k = e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            setPal(p => !p);
        } };
        window.addEventListener("keydown", k);
        return () => window.removeEventListener("keydown", k);
    }, []);
    const store = useMemo(() => ({ state, dispatch, go, toast, setFocus, setExp, openExp }), [state, go, toast, setFocus, setExp, openExp]);
    const cur = VIEWS.find(v => v.id === view);
    const curTitle = view === "dashboard" ? "Dashboard · " + (TABS.find(t => t.id === tab) || TABS[0]).label : cur.title;
    const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const items = useMemo(() => [
        ...VIEWS.map(v => ({ id: "v-" + v.id, group: "Vistas", label: v.label, hint: v.id === "dashboard" ? "Administración" : "Viajero", icon: v.icon, run: () => go(v.id) })),
        ...TABS.map(t => ({ id: "t-" + t.id, group: "Dashboard", label: t.label, hint: "Dashboard", icon: LayoutGrid, run: () => setTab(t.id) })),
        ...state.clients.map(c => { const t = state.trips.find(x => x.clientId === c.id); const dest = c.kind === "prospecto" ? "call-center" : c.kind === "corporativo" ? "pagos" : c.kind === "familia" ? "operaciones" : "concierge"; return { id: "e-" + c.id, group: "Expedientes", label: c.name, hint: (t ? t.pnr + " · " + ST[t.status][0] : c.city), icon: FolderOpen, run: () => { if (dest === "concierge")
                setFocus(c.id); go(dest); openExp(c.id); } }; }),
        { id: "a-panel", group: "Acciones", label: panel ? "Ocultar actividad de agentes" : "Mostrar actividad de agentes", icon: panel ? PanelRightClose : PanelRightOpen, run: () => setPanel(p => !p) },
        { id: "a-call", group: "Acciones", label: "Llamada de Roberto Jácome", hint: "Call Center", icon: Phone, run: () => { setTab("call-center"); openExp("roberto"); } },
    ], [go, setTab, openExp, setFocus, panel, state.clients, state.trips]);
    const views = { explorar: <ExploreView aiOn={aiOn} />, "explorar-3d": <Explore3DView />, concierge: <ConciergeView aiOn={aiOn} />, kiosco: <KioscoView aiOn={aiOn} />, dashboard: <DashboardView tab={tab} setTab={setTab} active={view === "dashboard"} /> };
    return (
        <Store.Provider value={store}>
            <div className="mv h-screen w-full flex overflow-hidden">
                <style>
                    {CSS}
                </style>
                <nav
                    aria-label="Vistas"
                    className="sf br flex flex-col items-center py-2 gap-1 shrink-0 z-20"
                    style={{ width: 68 }}>
                    <div
                        className="mono-mv text-lg flex items-center justify-center mb-2"
                        style={{ height: 40 }}
                        aria-label="Marketing VIP">
                        MV
                    </div>
                    {VIEWS.map(v => {
                        const Ic = v.icon, on = v.id === view;
                        return (
                            <React.Fragment key={v.id}>
                                {v.id === "dashboard" && <span
                                    aria-hidden="true"
                                    style={{ width: 28, borderTop: "1px solid #D2D2C8", margin: "6px 0" }} />}
                                <button
                                    onClick={() => go(v.id)}
                                    aria-label={v.label}
                                    aria-current={on ? "page" : undefined}
                                    className={"rl flex items-center justify-center rounded-md " + (on ? "sb ink" : "mut hv")}
                                    style={{ width: 44, height: 44 }}>
                                    <Ic size={18} />
                                    <span className="tipx">
                                        {v.label}
                                    </span>
                                </button>
                            </React.Fragment>
                        );
                    })}
                    <div className="mt-auto" />
                    <button
                        onClick={() => setPal(true)}
                        aria-label="Paleta de comandos"
                        className="rl flex items-center justify-center rounded-md mut hv"
                        style={{ width: 44, height: 44 }}>
                        <Command size={18} />
                        <span className="tipx">
                            {"Comandos \u00B7 "}
                            {isMac ? "⌘" : "Ctrl"}
                            K
                        </span>
                    </button>
                </nav>
                <div className="flex-1 flex flex-col min-w-0">
                    <header
                        className="sf bb flex items-center gap-3 px-4 shrink-0"
                        style={{ height: 48 }}>
                        <span
                            className="text-sm font-semibold truncate"
                            style={{ letterSpacing: "-.01em" }}>
                            {curTitle}
                        </span>
                        <span className="hidden md:inline text-xs mut truncate">
                            Marketing VIP · demo con datos de ejemplo
                        </span>
                        <div className="ml-auto flex items-center gap-2">
                            <span
                                className="hidden sm:inline-flex items-center text-xs mut bd rounded px-2 py-1 whitespace-nowrap">
                                <span className="tn ink font-semibold mr-1">
                                    7
                                </span>
                                agentes activos
                            </span>
                            <button
                                className="b2"
                                onClick={() => setPal(true)}
                                style={{ padding: "4px 8px" }}
                                aria-label="Abrir paleta de comandos">
                                <Search size={14} className="mut" />
                                <span className="hidden md:inline mut text-xs">
                                    Buscar
                                </span>
                                <span className="kbd">
                                    {isMac ? "⌘" : "Ctrl"}
                                    {" K"}
                                </span>
                            </button>
                            <button
                                className="b2"
                                onClick={() => setPanel(p => !p)}
                                style={{ padding: 6 }}
                                aria-label={panel ? "Ocultar actividad de agentes" : "Mostrar actividad de agentes"}
                                title="Actividad de agentes"
                                aria-pressed={panel}>
                                {panel ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
                            </button>
                        </div>
                    </header>
                    <div className="flex-1 flex min-h-0">
                        <main ref={mainRef} className="cq flex-1 overflow-y-auto scr cv min-w-0">
                            {VIEWS.map(v => <div key={v.id} hidden={v.id !== view} className="vin min-h-full">
                                {views[v.id]}
                            </div>)}
                            <footer className="bt px-8 py-4 text-xs mut flex flex-wrap justify-between gap-2">
                                <span>
                                    Marketing VIP · Quito, Ecuador
                                </span>
                                <span>
                                    Demostración con datos de ejemplo: nombres, precios y cifras son ilustrativos.
                                </span>
                            </footer>
                        </main>
                        <aside
                            aria-label="Panel lateral"
                            className={"sf overflow-hidden shrink-0 " + (panel ? "bl" : "")}
                            style={{ width: panel ? 340 : 0, transition: "width .28s cubic-bezier(.22,1,.36,1)" }}>
                            <SidePanel />
                        </aside>
                    </div>
                </div>
                <div id="mv-portal" />
                {pal && <Palette items={items} onClose={() => setPal(false)} />}
                {toastMsg && <div key={toastMsg.id} role="status" aria-live="polite" className="toast">
                    <div className="flex items-start gap-2.5 px-4 py-3 text-sm">
                        {toastMsg.k === "ok" ? <span className="mt-0.5" style={{ color: "#10B981" }}>
                            <Check size={14} />
                        </span> : <span
                            className="mt-1.5 rounded-full"
                            style={{ width: 6, height: 6, background: "#F59E0B", flex: "none" }} />}
                        <span className="flex-1">
                            {toastMsg.text}
                        </span>
                        <button
                            aria-label="Cerrar aviso"
                            className="opacity-60 hover:opacity-100"
                            onClick={() => setToastMsg(null)}>
                            <X size={14} />
                        </button>
                    </div>
                    <div className="tbar" />
                </div>}
            </div>
        </Store.Provider>
    );
}
ReactDOM.createRoot(document.getElementById("root")).render(<App />);
