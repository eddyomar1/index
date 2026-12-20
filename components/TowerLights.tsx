// Centres of the painted lights in public/img/horizonte.webp, in source pixels.
// The central beacon on the bottom tier is above the two outer lights.
const tiers = [
  [[1853.5, 42]],
  [
    [1814, 189],
    [1853, 188.5],
    [1893.5, 189],
  ],
  [
    [1814.5, 287],
    [1853.5, 282.5],
    [1894, 287],
  ],
] as const;

export default function TowerLights() {
  return tiers.map((lights, tier) =>
    lights.map(([x, y]) => (
      <span
        key={x + '-' + y}
        className="tower-light"
        style={{
          left: (x / 1983) * 100 + '%',
          top: (y / 793) * 100 + '%',
          animationDelay: -tier * 0.55 + 's',
        }}
      />
    )),
  );
}
