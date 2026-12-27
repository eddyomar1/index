import panorama from '@/data/panorama.json';
import meteors from '@/data/lake-meteors.json';
import { withBasePath } from '@/lib/basePath';

const { width: skyWidth, height: skyHeight } = panorama.lake;
const images = [panorama.cover, panorama.lake]
  .map(({ path }) => 'url(' + withBasePath(path) + ')')
  .join(', ');

export default function Meteors() {
  return (
    <>
      {meteors.map(({ x, y, width, height, delay }) => (
        <span
          key={y}
          className="meteor"
          style={{
            left: (100 * x) / skyWidth + '%',
            top: (100 * y) / skyHeight + '%',
            width: (100 * width) / skyWidth + '%',
            aspectRatio: width + ' / ' + height,
            animationDelay: delay + 's',
            backgroundImage: images,
            backgroundSize: (100 * skyWidth) / width + '% ' + (100 * skyHeight) / height + '%',
            // CSS positions are relative to the space left after sizing the image.
            backgroundPosition:
              (100 * x) / (skyWidth - width) + '% ' + (100 * y) / (skyHeight - height) + '%',
          }}
        />
      ))}
    </>
  );
}
