'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Languages, ChevronDown } from 'lucide-react';

type Language = {
  code: string;
  name: string;
};

type LanguageSelectorProps = {
  languages: Language[];
  selectedLanguages: string[];
  onSelectedLanguagesChange: (selected: string[]) => void;
};

export function LanguageSelector({
  languages,
  selectedLanguages,
  onSelectedLanguagesChange,
}: LanguageSelectorProps) {
  const handleCheckedChange = (code: string, checked: boolean) => {
    if (checked) {
      onSelectedLanguagesChange([...selectedLanguages, code]);
    } else {
      onSelectedLanguagesChange(selectedLanguages.filter((langCode) => langCode !== code));
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          <div className="flex items-center gap-2">
            <Languages className="text-accent" />
            <span>
              {selectedLanguages.length > 0
                ? `${selectedLanguages.length} language(s) selected`
                : 'Select Languages'}
            </span>
          </div>
          <ChevronDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <ScrollArea className="h-72">
          <div className="p-2">
            {languages.map((language) => (
              <div
                key={language.code}
                className="flex items-center space-x-3 p-2 rounded-md transition-colors hover:bg-accent/10"
              >
                <Checkbox
                  id={language.code}
                  checked={selectedLanguages.includes(language.code)}
                  onCheckedChange={(checked) => handleCheckedChange(language.code, !!checked)}
                  aria-label={`Select ${language.name}`}
                />
                <label
                  htmlFor={language.code}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 w-full"
                >
                  {language.name}
                </label>
              </div>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
