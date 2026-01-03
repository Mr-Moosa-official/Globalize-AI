'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { getLanguageName } from '@/lib/languages';
import { Send, Loader2, FileJson, FileText, Download, CheckCircle } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type TranslationEditorProps = {
  originalText: string;
  translations: Record<string, string>;
  onReview: (language: string, editedText: string, originalTranslation: string) => Promise<void>;
  onExport: (format: 'json' | 'txt', editedTranslations: Record<string, string>) => void;
};

export function TranslationEditor({
  originalText,
  translations,
  onReview,
  onExport,
}: TranslationEditorProps) {
  const [editedTranslations, setEditedTranslations] = useState<Record<string, string>>({});
  const [reviewState, setReviewState] = useState<Record<string, 'idle' | 'submitting' | 'submitted'>>({});

  const handleEditChange = (lang: string, value: string) => {
    setEditedTranslations((prev) => ({ ...prev, [lang]: value }));
    setReviewState(prev => ({ ...prev, [lang]: 'idle' }));
  };

  const submitReview = async (lang: string) => {
    const editedText = editedTranslations[lang] ?? translations[lang];
    if (editedText === translations[lang]) return; // No changes to submit

    setReviewState(prev => ({ ...prev, [lang]: 'submitting' }));
    await onReview(lang, editedText, translations[lang]);
    setReviewState(prev => ({ ...prev, [lang]: 'submitted' }));
  };

  const languageTabs = Object.keys(translations);

  return (
    <Card className="border-accent/20 h-full flex flex-col">
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-2xl font-bold flex items-center gap-2">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">2. Review & Export</span>
          </CardTitle>
          <CardDescription>Review and edit the AI translations. Your feedback helps us improve!</CardDescription>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Download className="h-4 w-4" />
              <span className="sr-only">Export</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onExport('json', editedTranslations)}>
              <FileJson className="mr-2 h-4 w-4" />
              <span>Export as JSON</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport('txt', editedTranslations)}>
              <FileText className="mr-2 h-4 w-4" />
              <span>Export as TXT</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-0">
        <Tabs defaultValue={languageTabs[0]} className="w-full flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-3">
            {languageTabs.map((lang) => (
              <TabsTrigger key={lang} value={lang}>
                {getLanguageName(lang)}
              </TabsTrigger>
            ))}
          </TabsList>
          {Object.entries(translations).map(([lang, translatedText]) => (
            <TabsContent key={lang} value={lang} className="flex-1 mt-4">
              <div className="space-y-4 h-full">
                <div className="space-y-2">
                  <Label htmlFor={`edit-${lang}`} className="text-primary">Your Edited Translation</Label>
                  <Textarea
                    id={`edit-${lang}`}
                    value={editedTranslations[lang] ?? translatedText}
                    onChange={(e) => handleEditChange(lang, e.target.value)}
                    className="h-48 text-base bg-muted/50 font-body transition-colors focus:bg-background"
                    aria-label={`Edit translation for ${getLanguageName(lang)}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Original AI Translation</Label>
                  <div className="p-3 text-sm border rounded-md bg-muted/20 font-body h-24 overflow-y-auto">
                    {translatedText}
                  </div>
                </div>
                <Button 
                  onClick={() => submitReview(lang)} 
                  disabled={reviewState[lang] === 'submitting' || reviewState[lang] === 'submitted' || (editedTranslations[lang] ?? translatedText) === translatedText}
                  className="w-full"
                >
                  {reviewState[lang] === 'submitting' ? <Loader2 className="animate-spin" /> : reviewState[lang] === 'submitted' ? <CheckCircle /> : <Send />}
                  {reviewState[lang] === 'submitted' ? 'Feedback Submitted' : 'Submit Feedback'}
                </Button>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
