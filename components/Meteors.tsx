import panorama from '@/data/panorama.json';
import { withBasePath } from '@/lib/basePath';

// Percentages are relative to the sky, so trajectories stay clear of the ridges.
const paths = [
  [89, 3, 8, 1],
  [51, 5, 5, 4],
  [82, 12, 4, 7],
  [33, 14, 9, 9],
  [72, 3, 6, 12],
  [20, 4, 5, 16],
  [88, 9, 3, 19],
];
export default function Meteors() {
  return (
    <>
      {paths.map(([left, top, width, delay]) => (
        <span
          key={delay}
          className="meteor"
          style={{
            left: left + '%',
            top: top + '%',
            width: width + '%',
            animationDelay: delay + 's',
            backgroundImage: 'url(' + withBasePath(panorama.meteor.path) + ')',
          }}
        />
      ))}
    </>
  );
}
