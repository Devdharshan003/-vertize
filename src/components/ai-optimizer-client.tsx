
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { suggestOptimalAdPlacements } from '@/lib/actions';
import type { SuggestOptimalAdPlacementsOutput } from '@/lib/actions';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Zap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  targetAudience: z.string().min(10, { message: "Please describe your target audience in more detail." }),
  campaignGoals: z.string().min(10, { message: "Please describe your campaign goals in more detail." }),
  budget: z.coerce.number().min(1, { message: "Budget must be greater than 0." }),
  exampleAds: z.string().optional(),
});

export function AIOptimizerClient() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SuggestOptimalAdPlacementsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      targetAudience: "",
      campaignGoals: "",
      budget: 1000,
      exampleAds: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const response = await suggestOptimalAdPlacements(values);
      setResult(response);
    } catch (e) {
      setError("An error occurred while fetching suggestions. Please try again.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card>
        <CardHeader>
          <CardTitle>Campaign Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="targetAudience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Audience</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Young professionals aged 25-35, interested in tech gadgets and urban living." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="campaignGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Campaign Goals</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Increase brand awareness, drive sales for a new product, generate leads." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="budget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="1000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="exampleAds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Example Ad Copy/Concepts (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., 'Unlock your potential with the new SpeedBook Pro. Blazing fast, feather light.'" {...field} />
                    </FormControl>
                    <FormDescription>
                      Providing examples can help the AI give more tailored suggestions.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Optimizing...' : <>Get Suggestions <Zap className="ml-2 h-4 w-4" /></>}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="space-y-4">
        <Card className="min-h-[500px]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="text-yellow-400" />
              AI-Powered Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && <LoadingSkeleton />}
            {error && <p className="text-destructive">{error}</p>}
            {result && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Suggested Placements</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">{result.suggestedPlacements}</div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Reasoning</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground whitespace-pre-wrap">{result.reasoning}</div>
                </div>
              </div>
            )}
            {!loading && !result && !error && <p className="text-muted-foreground">Your ad placement suggestions will appear here once you submit your campaign details.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2"><Skeleton className="h-6 w-1/3" /></h3>
        <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
        </div>
      </div>
      <div>
        <h3 className="text-lg font-semibold mb-2"><Skeleton className="h-6 w-1/4" /></h3>
         <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/6" />
        </div>
      </div>
    </div>
  )
}
