import { Star } from 'lucide-react';

interface Props {
  rating: number;
  totalRatings?: number;
  size?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
}

export default function StarRating({ rating, totalRatings, size = 16, interactive = false, onRate }: Props) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center gap-1">
      {stars.map(star => (
        <Star
          key={star}
          size={size}
          className={`${
            star <= Math.round(rating)
              ? 'fill-yellow-400 text-yellow-400'
              : 'text-gray-300'
          } ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
          onClick={() => interactive && onRate?.(star)}
        />
      ))}
      {totalRatings !== undefined && (
        <span className="text-sm text-gray-600 ml-1">({totalRatings})</span>
      )}
    </div>
  );
}
