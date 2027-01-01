import "./mountain.css";

// Coordinates are relative to the 1024 x 390 hero in the approved layout.
const summit = "M190 322 C285 303 355 250 400 247 S468 209 513 207 Q530 207 550 192 C577 169 589 197 619 176 S645 169 662 158 L691 134 C706 120 704 138 721 125 Q733 105 742 105 C754 102 752 85 768 86 C783 86 781 67 797 70 Q809 74 834 44 C848 31 850 20 860 20 C870 20 887 47 903 43 S941 67 951 65 Q964 56 980 64 C1010 81 1052 83 1120 86";
const foothill = "M200 370 C348 363 405 259 476 265 S545 241 583 245 C648 253 695 145 753 165 S814 203 846 198 C887 194 921 135 953 144 S990 170 1012 158 L1100 120";
const slope = "M352 416 C423 393 476 339 522 343 S589 329 619 310 C656 284 681 278 708 270 S747 233 777 235 S815 219 847 212 C879 203 926 147 969 151 S1049 164 1104 136";

function contours(path: string, count: number, spacing: number, drift: number) {
  return Array.from({ length: count }, (_, i) => {
    const depth = i / count;
    const y = i * spacing * (.38 + depth) + .7 * Math.sin(i * 1.6);
    const x = i * drift + 3 * Math.sin(i * .72);
    const tilt = depth * .14 * Math.sin(i * .21) + .022 * Math.sin(i * .88);
    const stretch = 1 + depth * .22 + .014 * Math.sin(i * 1.2);
    return (
      <path key={i} d={path}
        transform={`translate(${x} ${y}) translate(860 0) matrix(1 ${tilt} 0 ${stretch} 0 0) translate(-860 0)`}
        strokeWidth={i < 2 ? 1.65 : .8}
        opacity={Math.max(.14, .94 - depth + .14 * Math.cos(i * 2.3))} />
    );
  });
}

export function Mountain() {
  return (
    <svg className="mountain" aria-hidden="true" viewBox="0 0 1024 390" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ridge" x1="0" x2="1" y1="1" y2="0">
          <stop stopColor="#008c55" stopOpacity="0" />
          <stop offset=".45" stopColor="#20d497" />
          <stop offset=".77" stopColor="#bbffe2" />
          <stop offset="1" stopColor="#54e3b3" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#ridge)" strokeLinejoin="round">
        {contours(summit, 58, 3.65, .6)}
        <path d={foothill + "V500 H200Z"} fill="var(--hero)" stroke="none" />
        {contours(foothill, 32, 3.5, -2.4)}
        <path d={slope + "V500 H352Z"} fill="var(--hero)" stroke="none" />
        {contours(slope, 36, 6.5, 2.2)}
      </g>
    </svg>
  );
}
