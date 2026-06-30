import { Creative } from '@/lib/types';

interface CreativeListItemProps {
  creative: Creative;
}

export function CreativeListItem({ creative }: CreativeListItemProps) {
  return (
    <div className="flex items-start gap-4 p-4 border-b last:border-0 hover:bg-muted/50 transition-colors">
      {/* Thumbnail */}
      <div className="flex-shrink-0">
        <div className="w-16 h-16 rounded-md overflow-hidden bg-gray-100">
          <img
            src={creative.imageUrl}
            alt={creative.headline}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-1">{creative.previewText}</p>
        <h4 className="font-semibold text-sm mb-1 truncate">{creative.headline}</h4>
        <p className="text-xs text-muted-foreground line-clamp-2">{creative.description}</p>
      </div>
    </div>
  );
}
