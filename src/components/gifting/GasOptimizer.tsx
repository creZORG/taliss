

"use client";

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getGasFeeSuggestion } from '@/app/actions';
import type { UrgencyLevel } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Bot, Fuel, Loader2, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState, useTransition } from 'react';
import { Button } from '../ui/button';

const initialState = {
  suggestion: {
    estimatedFee: 30,
    recommendation: "A gas price of 30 Gwei provides a balance of cost and speed. Confirmation should take less than a minute.",
    timingSuggestion: "Current network traffic is moderate.",
  },
  error: null,
};


function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="ghost" size="icon" disabled={pending} className="absolute right-2 top-2 text-primary disabled:opacity-50">
      {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Bot className="h-5 w-5" />}
      <span className="sr-only">Get Suggestion</span>
    </Button>
  );
}

export default function GasOptimizer() {
  const [state, formAction] = useActionState(getGasFeeSuggestion, initialState);
  const [urgency, setUrgency] = useState<UrgencyLevel>('medium');
  const [isPending, startTransition] = useTransition();


  // Automatically submit form when urgency changes
  useEffect(() => {
    const form = document.getElementById('gas-optimizer-form') as HTMLFormElement;
    if (form) {
      const formData = new FormData(form);
      formData.set('urgencyLevel', urgency);
      // Using startTransition to avoid spinners on every radio change
      startTransition(() => {
        formAction(formData);
      });
    }
  }, [urgency, formAction]);


  return (
    <Card className="bg-secondary/50">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <Fuel className="h-5 w-5 text-primary" />
          <CardTitle className="text-base font-semibold">AI Gas Optimizer</CardTitle>
        </div>
         <CardDescription className="text-xs">Let our AI suggest the optimal gas fee for your transaction urgency.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="gas-optimizer-form" action={formAction} className="space-y-4">
          <div className="space-y-2">
            <RadioGroup
              name="urgencyLevel"
              value={urgency}
              onValueChange={(value: UrgencyLevel) => setUrgency(value)}
              className="grid grid-cols-3 gap-2"
            >
              {(['low', 'medium', 'high'] as UrgencyLevel[]).map((level) => (
                <div key={level}>
                  <RadioGroupItem value={level} id={level} className="sr-only" />
                  <Label
                    htmlFor={level}
                    className={cn(
                      "flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground cursor-pointer text-center",
                      urgency === level && "border-primary"
                    )}
                  >
                    <span className="capitalize text-sm font-medium">{level}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
          <div className="relative rounded-lg border bg-background p-4 min-h-[100px] flex items-center justify-center">
             <div className="absolute right-2 top-2">
                {(isPending) && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
            </div>
            {state.error && (
              <div className="text-center text-destructive flex flex-col items-center gap-2">
                <TriangleAlert className="h-6 w-6" />
                <p className="text-sm">{state.error}</p>
              </div>
            )}
            {!state.error && state.suggestion && (
              <div className="space-y-2 text-sm text-center">
                <p className="font-medium text-foreground">
                  Suggested Fee: <span className="text-primary font-bold">{state.suggestion.estimatedFee} Gwei</span>
                </p>
                <p className="text-muted-foreground text-xs">{state.suggestion.recommendation}</p>
                 {state.suggestion.timingSuggestion && (
                    <p className="text-muted-foreground text-xs italic">{state.suggestion.timingSuggestion}</p>
                )}
              </div>
            )}
             {!state.error && !state.suggestion && !isPending && (
                <div className="text-center text-muted-foreground">Select an urgency level.</div>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
