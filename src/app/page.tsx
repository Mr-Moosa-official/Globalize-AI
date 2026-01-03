'use client';

import { useState } from 'react';
import { translateContent } from '@/ai/flows/ai-translate-content';
import { reviewAndEditTranslation } from '@/ai/flows/review-and-edit-translation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/app/header';
import { LanguageSelector } from '@/components/app/language-selector';
import { TranslationEditor } from '@/components/app/translation-editor';
import { LANGUAGES } from '@/lib/languages';
import { Sparkles, Loader2, FileJson, FileText, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  const [originalText, setOriginalText] = useState('');
  const [targetLanguages, setTargetLanguages] = useState<string[]>([]);
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleTranslate = async () => {
    if (!originalText.trim() || targetLanguages.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Missing Input',
        description: 'Please provide text to translate and select at least one target language.',
      });
      return;
    }

    setIsLoading(true);
    setTranslations({});
    try {
      const result = await translateContent({
        content: originalText,
        targetLanguages: targetLanguages,
      });
      setTranslations(result);
    } catch (error) {
      console.error('Translation error:', error);
      toast({
        variant: 'destructive',
        title: 'Translation Failed',
        description: 'An error occurred while translating the content.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReview = async (language: string, editedText: string, originalTranslation: string) => {
    try {
      await reviewAndEditTranslation({
        originalText,
        sourceLanguage: 'en', // Assuming source is always English for now
        targetLanguage: language,
        translatedText: originalTranslation,
        editedText: editedText,
      });
      toast({
        title: 'Feedback Submitted',
        description: 'Thank you for helping improve our translations!',
      });
    } catch (error) {
      console.error('Review submission error:', error);
      toast({
        variant: 'destructive',
        title: 'Feedback Failed',
        description: 'Could not submit your feedback at this time.',
      });
    }
  };

  const handleExport = (format: 'json' | 'txt', editedTranslations: Record<string, string>) => {
    let contentToExport = '';
    const finalTranslations = { ...translations };

    for (const lang in editedTranslations) {
      if (Object.prototype.hasOwnProperty.call(editedTranslations, lang)) {
        finalTranslations[lang] = editedTranslations[lang];
      }
    }

    if (format === 'json') {
      contentToExport = JSON.stringify({
        original: originalText,
        translations: finalTranslations,
      }, null, 2);
    } else {
      contentToExport = `Original Text:\n${originalText}\n\n`;
      contentToExport += Object.entries(finalTranslations)
        .map(([lang, text]) => `--- Translation (${lang}) ---\n${text}`)
        .join('\n\n');
    }

    const blob = new Blob([contentToExport], { type: format === 'json' ? 'application/json' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translations.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const hasTranslations = Object.keys(translations).length > 0;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">1. Input</span>
              </CardTitle>
              <CardDescription>Enter the content you want to translate and select the target languages.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Textarea
                value={originalText}
                onChange={(e) => setOriginalText(e.target.value)}
                placeholder="Enter or paste text here..."
                className="h-64 text-base bg-muted/50 font-body transition-colors focus:bg-background"
                aria-label="Content to translate"
              />
              <LanguageSelector
                languages={LANGUAGES}
                selectedLanguages={targetLanguages}
                onSelectedLanguagesChange={setTargetLanguages}
              />
              <Button onClick={handleTranslate} disabled={isLoading || !originalText.trim() || targetLanguages.length === 0} size="lg">
                {isLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Sparkles />
                )}
                Translate
              </Button>
            </CardContent>
          </Card>
          
          <div className="flex flex-col gap-4">
            {isLoading ? (
              <Card className="flex flex-col items-center justify-center h-full border-accent/20 animate-pulse">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Translating...</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-center">
                  <Loader2 className="w-16 h-16 text-accent animate-spin" />
                </CardContent>
              </Card>
            ) : hasTranslations ? (
              <TranslationEditor
                originalText={originalText}
                translations={translations}
                onReview={handleReview}
                onExport={handleExport}
              />
            ) : (
              <Card className="flex items-center justify-center h-full border-dashed border-accent/20">
                <div className="text-center text-muted-foreground p-8">
                  <Sparkles className="mx-auto h-12 w-12 text-primary/50 mb-4" />
                  <h3 className="text-xl font-semibold">Your translations will appear here</h3>
                  <p>Get started by entering some text and selecting languages.</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
