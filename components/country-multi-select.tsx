'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface CountryMultiSelectProps {
  selectedCountries: string[];
  onCountryChange: (value: string[]) => void;
  countryOptions: { id: string; name: string }[];
  label?: string;
  placeholder?: string;
}

export function CountryMultiSelect({
  selectedCountries,
  onCountryChange,
  countryOptions,
  label = 'Country',
  placeholder = 'Select countries',
}: CountryMultiSelectProps) {
  const [open, setOpen] = useState(false);

  const handleToggle = (countryId: string) => {
    if (selectedCountries.includes(countryId)) {
      onCountryChange(selectedCountries.filter((id) => id !== countryId));
    } else {
      onCountryChange([...selectedCountries, countryId]);
    }
  };

  const getDisplayText = () => {
    if (selectedCountries.length === 0) {
      return placeholder;
    }
    if (selectedCountries.length === 1) {
      return countryOptions.find((c) => c.id === selectedCountries[0])?.name || placeholder;
    }
    return `${selectedCountries.length} countries selected`;
  };

  return (
    <div className="space-y-2">
      <Label className="text-label">{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start text-body h-9 px-3 py-2"
          >
            {getDisplayText()}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[280px] p-0" align="start">
          <div className="p-3 max-h-[300px] overflow-y-auto">
            {countryOptions.map((country) => (
              <div
                key={country.id}
                className="flex items-center gap-2 px-2 py-2 hover:bg-accent rounded-md cursor-pointer"
                onClick={() => handleToggle(country.id)}
              >
                <div className={`w-4 h-4 border rounded flex items-center justify-center flex-shrink-0 ${
                  selectedCountries.includes(country.id)
                    ? 'bg-primary border-primary'
                    : 'border-input'
                }`}>
                  {selectedCountries.includes(country.id) && (
                    <svg className="w-3 h-3 text-primary-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
                <span className="text-body flex-1">{country.name}</span>
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
