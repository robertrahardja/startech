// Folds the flat pattern into the bracket. Same maths as model.fold in the build
// scripts (startech_ai/multimodal/cad/site-demos/drawing); verify.py checks they agree.
// Flat coordinates: x across, u along the blank from the base edge, w through the sheet
// (0 = outside face). Each bend keeps its neutral-layer length (the bend allowance), so
// while it closes its radius is BA / angle. The base stays put.

export function folder({ T, K, BASE, segments }) {
  const WN = T * (1 - K);
  let frames = null, at = -1;

  function setup(t) {
    if (t === at) return;
    at = t;
    const theta = t * Math.PI / 2;
    let py = BASE, pz = WN, dy = -1, dz = 0, ny = 0, nz = 1;
    frames = segments.map(([kind, u0, len]) => {
      const s = { bend: kind === 'bend' && theta > 1e-9, u0, end: u0 + len, len, py, pz, dy, dz, ny, nz };
      if (!s.bend) { py += len * dy; pz += len * dz; return s; }
      const rho = len / theta, c = Math.cos(theta), sn = Math.sin(theta);
      s.rho = rho; s.cy = py + rho * ny; s.cz = pz + rho * nz;
      const nny = -sn * dy + c * ny, nnz = -sn * dz + c * nz;
      dy = c * dy + sn * ny; dz = c * dz + sn * nz; ny = nny; nz = nnz;
      py = s.cy - rho * ny; pz = s.cz - rho * nz;
      return s;
    });
  }

  // Local frame at u: o = [Y, Z, dY, dZ, nY, nZ] of the neutral layer (d along u, n towards the inside)
  function frame(u, o) {
    let s = frames[frames.length - 1];
    for (const f of frames) if (u <= f.end) { s = f; break; }
    if (!s.bend) {
      const a = u - s.u0;
      o[0] = s.py + a * s.dy; o[1] = s.pz + a * s.dz; o[2] = s.dy; o[3] = s.dz; o[4] = s.ny; o[5] = s.nz;
    } else {
      const phi = Math.min(Math.max(u - s.u0, 0), s.len) / s.rho, c = Math.cos(phi), sn = Math.sin(phi);
      o[2] = c * s.dy + sn * s.ny; o[3] = c * s.dz + sn * s.nz;
      o[4] = -sn * s.dy + c * s.ny; o[5] = -sn * s.dz + c * s.nz;
      o[0] = s.cy - s.rho * o[4]; o[1] = s.cz - s.rho * o[5];
    }
    return o;
  }

  const f = new Float64Array(6);
  return {
    // One point, in the part's own coordinates (X across, Y depth, Z up), as in the STEP file
    point(t, x, u, w) {
      setup(t); frame(u, f);
      const s = w - WN;
      return [x, f[0] + s * f[4], f[1] + s * f[5]];
    },
    // A whole buffer of flat points (and normals) into three.js axes: x = X, y = Z, z = -Y
    mesh(t, src, dst, nsrc = null, ndst = null) {
      setup(t);
      for (let i = 0; i < src.length; i += 3) {
        frame(src[i + 1], f);
        const s = src[i + 2] - WN;
        dst[i] = src[i]; dst[i + 1] = f[1] + s * f[5]; dst[i + 2] = -(f[0] + s * f[4]);
        if (nsrc) {
          const nx = nsrc[i] / 127, nu = nsrc[i + 1] / 127, nw = nsrc[i + 2] / 127;
          ndst[i] = nx; ndst[i + 1] = nu * f[3] + nw * f[5]; ndst[i + 2] = -(nu * f[2] + nw * f[4]);
        }
      }
    },
  };
}
