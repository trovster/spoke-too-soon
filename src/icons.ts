const shapes: Record<string, string> = {
  pin: '<path fill="#fc7051" d="M20 37C16 32 6 23 6 15a14 14 0 1 1 28 0c0 8-10 17-14 22Z"/><circle fill="#ffedb6" cx="20" cy="15" r="5"/>',
  bag: '<path d="M15 9V6q0-4 5-4t5 4v3M8 21Q2 19 2 26v6q0 3 7 3M32 21q6-2 6 5v6q0 3-7 3" fill="#a8492c"/><rect x="6" y="7" width="28" height="30" rx="9" fill="#ff884c"/><path fill="#f05b35" d="M6 18q0-8 7-9h14q7 1 7 9l-4 3H10Z"/><rect x="11" y="24" width="18" height="10" rx="3" fill="#ffb74c"/><path fill="#ffe59d" d="m20 11 4 4-4 4-4-4Z"/><path d="M14 28h12"/>',
  eye: '<path d="M2 23Q20 1 38 23Q20 44 2 23Z" fill="#fff5d8"/><circle cx="20" cy="22" r="8" fill="#56d6cc"/><circle cx="20" cy="22" r="3" fill="#211937"/><path stroke="#ffca55" d="M9 11 6 7M30 11l4-4M20 8V3"/>',
  tasks:
    '<g transform="rotate(9 20 20)"><rect x="6" y="5" width="28" height="33" rx="4" fill="#ed9750"/><rect x="9" y="9" width="22" height="25" rx="1" fill="#fff1d3"/><path d="M13 5h4a3 3 0 0 1 6 0h4v6H13Z" fill="#ffcc4f"/><path d="M22 18h5m-5 9h5"/><path stroke="#29978d" d="m12 18 2 2 4-5m-6 12 2 2 4-5"/></g>',
  sound: '<path d="M4 14h7l10-8v28l-10-8H4Z" fill="currentColor"/><path d="M26 13q6 7 0 14m5-19q11 12 0 24"/>',
  mute: '<path d="M4 14h7l10-8v28l-10-8H4Z" fill="currentColor"/><path d="m27 15 10 10m0-10L27 25"/>',
  pause:
    '<rect x="8" y="6" width="8" height="28" rx="2" fill="currentColor"/><rect x="24" y="6" width="8" height="28" rx="2" fill="currentColor"/>',
  close: '<path d="m10 10 20 20m0-20L10 30"/>',
  arrow: '<path d="M6 20h27m-9-10 10 10-10 10"/>',
  talk: '<path fill="#fff0bb" d="M5 6h30v22H20L9 36v-8H5Z"/><path d="M13 17h1m6 0h1m6 0h1"/>',
  mouse: '<rect x="9" y="3" width="22" height="34" rx="11"/><path d="M20 10v6"/>',
  string: '<path fill="#ffb76e" d="M8 5h24v5h-3v20h3v5H8v-5h3V10H8Z"/><path d="m11 12 18 5-18 4 18 5-18 1"/>',
  magnet: '<path d="M6 6h9v17a5 5 0 0 0 10 0V6h9v17a14 14 0 0 1-28 0Z" fill="#fa6451"/><path d="M6 13h9m10 0h9"/>',
  tape: '<rect x="5" y="3" width="30" height="34" rx="5" fill="#62d4ce"/><rect x="9" y="8" width="22" height="13" rx="3" fill="#ffde8c"/><path d="M15 14h1m8 0h1M10 29h20"/>',
  cash: '<path fill="#86ddb6" d="M2 7h36v26H2Z"/><text x="20" y="27" text-anchor="middle" stroke="none" fill="#283142" font-size="20">£5</text>',
  link: '<g transform="rotate(-32 20 20)"><rect x="2" y="12" width="36" height="16" rx="8" fill="#e3d1a2"/><circle cx="10" cy="20" r="3"/><circle cx="30" cy="20" r="3"/></g>',
  tube: '<circle cx="20" cy="20" r="17" fill="#504666"/><circle cx="20" cy="20" r="10" fill="#ffefc9"/><path d="M20 30v-5"/>',
}
shapes.chime = shapes.tape + '<circle cx="30" cy="9" r="6" fill="#fd5134"/>'
shapes.fishing =
  '<path stroke="#5b3854" d="M20 1Q9 5 20 13"/><g transform="translate(35,42) rotate(180) scale(.75)">' +
  shapes.magnet +
  '</g>'
export function icon(key: string) {
  const simple = ['mute', 'sound', 'pause', 'mouse', 'arrow', 'close'].includes(key)
  return (
    '<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="' +
    (simple ? 'currentColor' : '#271d34') +
    '" stroke-width="' +
    (simple ? 3.5 : 2.2) +
    '" stroke-linecap="round" stroke-linejoin="round">' +
    shapes[key] +
    '</svg>'
  )
}
// Jamie riding into the sunset, for the final screen.
export const ridingHome =
  '<svg class="riding" aria-hidden="true" viewBox="125 0 150 150" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
  '<defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#5663bc"/><stop offset=".4" stop-color="#da8aac"/><stop offset=".72" stop-color="#ffa476"/><stop offset="1" stop-color="#ffdc8d"/></linearGradient></defs>' +
  '<path fill="url(#dusk)" d="M-200 0H600V150H-200Z"/>' +
  '<g transform="translate(200 84)"><g class="rays" fill="#fff6b3" opacity=".28">' +
  Array.from({ length: 12 }, (_, i) => `<path d="M0 0-15-240H15Z" transform="rotate(${i * 30})"/>`).join('') +
  '</g><circle r="54" fill="#fff6b3"/></g>' +
  '<path fill="#86517b" d="M-200 140V82h28V64h30v30h24V72h34v22h28V60h30v28h26V70h20v22h16V60h26v36h20V78h22v60H0ZM600 140V86h-30V62h-28v32h-26V74h-34v20h-26V58h-32v26h-24V66h-24v28h-18V56h-26v40h-20V80h-22v58h132Z"/>' +
  '<path fill="#433763" d="M-200 140v-30h40V98h36v16h40v-14h44v8h74V96h22v16h30v28H0ZM600 140v-34h-44V94h-38v18h-42V98h-40v6h-66V92h-26v22h-34v26h90Z"/>' +
  '<path fill="#34304a" d="M-200 136H600V150H-200Z"/><path stroke="#fff0cf" stroke-width="2.5" stroke-dasharray="20 16" d="M-200 145H600"/>' +
  '<g class="ride">' +
  [162, 236]
    .map(
      (x) =>
        `<g transform="translate(${x} 115)"><g class="wheel"><circle r="20" stroke="#25233b" stroke-width="5"/><path stroke="#fff0cf" stroke-width="1.5" d="M-17 0H17M0-17V17M-12-12 12 12M12-12-12 12"/></g></g>`,
    )
    .join('') +
  '<path stroke="#ffb52c" stroke-width="5" d="m162 115 20-32h42l-26 32h-36m20-32 16 32m26-32-4-12m4 12 12 32"/>' +
  '<path stroke="#25233b" stroke-width="5" d="M172 79h16m32-8h12"/>' +
  '<path stroke="#263a55" stroke-width="11" d="m184 74 21 12-7 24"/><path stroke="#f0402f" stroke-width="7" d="M197 115h10"/>' +
  '<rect x="164" y="38" width="17" height="27" rx="6" transform="rotate(18 172 51)" fill="#16665c"/>' +
  '<path stroke="#f39a1d" stroke-width="18" d="m184 68 9-22"/><path stroke="#ffb13c" stroke-width="7" d="m194 47 13 15 17 6"/>' +
  '<circle cx="202" cy="25" r="11" fill="#d99a77"/><path fill="#f0402f" d="M189 24a13 13 0 0 1 25-4l9 3-1 3Z"/>' +
  '</g></svg>'
