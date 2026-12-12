import { useEffect, useState } from 'react';
import fallbackCurry from '../assets/images/feature-curry.jpg';

export default function FoodImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const validSrc = !failed && src && src.trim() ? src : fallbackCurry;

  return (
    <img
      src={validSrc}
      alt={alt || 'Nutritious dish'}
      className={className}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}
