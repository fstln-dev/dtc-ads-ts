import { Card, CardContent } from '@/components/ui/card';
import { Creative } from '@/lib/types';

interface CreativeCardProps {
  creative: Creative;
}

export function CreativeCard({ creative }: CreativeCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-square bg-gray-100">
        <img
          src={creative.imageUrl}
          alt={creative.headline}
          className="h-full w-full object-cover"
        />
      </div>
      <CardContent className="p-4">
        <p className="text-xs text-gray-600 mb-2">{creative.previewText}</p>
        <h4 className="font-semibold text-sm mb-1">{creative.headline}</h4>
        <p className="text-xs text-gray-600 line-clamp-2">{creative.description}</p>
      </CardContent>
    </Card>
  );
}
