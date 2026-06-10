'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search } from 'lucide-react';

interface FilterSearchProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}

export function FilterSearch({
  value,
  onChange,
  label = 'Search',
  placeholder = 'Search...',
}: FilterSearchProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="search" className="text-label">{label}</Label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          id="search"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pl-9 text-body"
        />
      </div>
    </div>
  );
}
