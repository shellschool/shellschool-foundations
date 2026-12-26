// src/core/md5.js
var K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0);
var R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
function md5(bytes) {
  const n = bytes.length, len = (n + 72 >> 6) * 64 || 64, b = new Uint8Array(len);
  b.set(bytes);
  b[n] = 128;
  const dv = new DataView(b.buffer);
  dv.setUint32(len - 8, n * 8 >>> 0, true);
  dv.setUint32(len - 4, Math.floor(n / 2 ** 29), true);
  let a0 = 1732584193, b0 = 4023233417 | 0, c0 = 2562383102 | 0, d0 = 271733878;
  for (let o = 0; o < len; o += 64) {
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      const q = i >> 4;
      let F, g;
      if (q === 0) {
        F = B & C | ~B & D;
        g = i;
      } else if (q === 1) {
        F = D & B | ~D & C;
        g = (5 * i + 1) % 16;
      } else if (q === 2) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = 7 * i % 16;
      }
      F = F + A + K[i] + dv.getInt32(o + g * 4, true) | 0;
      A = D;
      D = C;
      C = B;
      const r = R[q * 4 + i % 4];
      B = B + (F << r | F >>> 32 - r) | 0;
    }
    a0 = a0 + A | 0;
    b0 = b0 + B | 0;
    c0 = c0 + C | 0;
    d0 = d0 + D | 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((v, i) => out.setInt32(i * 4, v, true));
  return [...new Uint8Array(out.buffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export {
  md5
};
