'use client';

import { useState } from 'react';
import { subDays, subMonths, format, startOfDay, endOfDay, differenceInDays } from 'date-fns';
import { DayPicker } from 'react-day-picker';
import { Button } from './ui/button';
import { CalendarIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

interface DateRangePickerProps {
  startDate: Date;
  endDate: Date;
  onDateRangeChange: (startDate: Date, endDate: Date) => void;
}

const presets = [
  {
    label: 'Last 7 days',
    startDate: subDays(new Date(), 7),
    endDate: new Date(),
  },
  {
    label: 'Last 15 days',
    startDate: subDays(new Date(), 15),
    endDate: new Date(),
  },
  {
    label: 'Last 30 days',
    startDate: subDays(new Date(), 30),
    endDate: new Date(),
  },
  {
    label: 'Last 90 days',
    startDate: subDays(new Date(), 90),
    endDate: new Date(),
  },
  {
    label: 'This month',
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate: new Date(),
  },
  {
    label: 'Last month',
    startDate: subMonths(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 1),
    endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  },
];

export function DateRangePicker({
  startDate,
  endDate,
  onDateRangeChange,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);

  const handlePreset = (preset: typeof presets[0]) => {
    onDateRangeChange(
      startOfDay(preset.startDate),
      endOfDay(preset.endDate)
    );
  };

  const getDaysDiff = () => {
    const diff = differenceInDays(endDate, startDate);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return `${diff} days`;
  };

  return (
    <div className="flex items-center gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="justify-start text-left font-normal w-[280px]">
            <CalendarIcon className="mr-2 h-4 w-4" />
            <span className="text-body">{format(startDate, 'MMM d, yyyy')} - {format(endDate, 'MMM d, yyyy')}</span>
            <span className="ml-2 text-label text-muted-foreground">({getDaysDiff()})</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3">
            <div className="flex flex-wrap gap-2 mb-3">
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handlePreset(preset);
                    setOpen(false);
                  }}
                  className="text-label"
                >
                  {preset.label}
                </Button>
              ))}
            </div>
            <div className="border-t pt-3">
              <DayPicker
                mode="range"
                defaultMonth={startDate}
                selected={{ from: startDate, to: endDate }}
                onSelect={(range) => {
                  if (range?.from && range?.to) {
                    onDateRangeChange(
                      startOfDay(range.from),
                      endOfDay(range.to)
                    );
                  }
                }}
                numberOfMonths={2}
                className="border-0"
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
