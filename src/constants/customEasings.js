export const backOutEase = (t, s = this.easeOvershoot) => {
  const inv = t - 1;
  return 1 + s * inv * inv * inv + s * inv * inv;
};
export const backInEase = (t, s = 1.70158) => {
  return t * t * ((s + 1) * t - s);
};
function catmullRom(p0, p1, p2, p3, t) {
  var v0 = (p2 - p0) * 0.5,
    v1 = (p3 - p1) * 0.5,
    t2 = t * t,
    t3 = t * t2;

  return (
    (2 * p1 - 2 * p2 + v0 + v1) * t3 +
    (-3 * p1 + 3 * p2 - 2 * v0 - v1) * t2 +
    v0 * t +
    p1
  );
}
export function catmullRomInterpolation(v, k) {
  var m = v.length - 1;
  var f = m * k;
  var i = Math.floor(f);

  if (v[0] === v[m]) {
    if (k < 0) {
      i = Math.floor((f = m * (1 + k)));
    }

    return catmullRom(
      v[(i - 1 + m) % m],
      v[i],
      v[(i + 1) % m],
      v[(i + 2) % m],
      f - i
    );
  } else {
    if (k < 0) {
      return v[0] - (catmullRom(v[0], v[0], v[1], v[1], -f) - v[0]);
    }

    if (k > 1) {
      return v[m] - (catmullRom(v[m], v[m], v[m - 1], v[m - 1], f - m) - v[m]);
    }

    return catmullRom(
      v[i ? i - 1 : 0],
      v[i],
      v[m < i + 1 ? m : i + 1],
      v[m < i + 2 ? m : i + 2],
      f - i
    );
  }
}
