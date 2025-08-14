
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getSupportResponse } from '@/lib/actions';

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, User, Bot, Loader } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  query: z.string().min(1, { message: "Please enter a question." }),
});

type Message = {
    role: 'user' | 'assistant';
    content: string;
};

type SupportChatClientProps = {
    faqs: { question: string; answer: string; }[];
};

export function SupportChatClient({ faqs }: SupportChatClientProps) {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      query: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const userMessage: Message = { role: 'user', content: values.query };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);
    form.reset();

    try {
      const response = await getSupportResponse({ query: values.query, faqs });
      const assistantMessage: Message = { role: 'assistant', content: response };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (e) {
      const errorMessage: Message = { role: 'assistant', content: "Sorry, I couldn't get a response. Please try again." };
      setMessages(prev => [...prev, errorMessage]);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-[450px]">
        <ScrollArea className="flex-grow p-4 border rounded-md mb-4">
            <div className="space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-muted-foreground">Ask me anything about @vertize!</div>
                )}
                {messages.map((message, index) => (
                    <div key={index} className={cn(
                        "flex items-start gap-3",
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                    )}>
                        {message.role === 'assistant' && (
                             <Avatar className="h-8 w-8">
                                <AvatarFallback><Bot /></AvatarFallback>
                            </Avatar>
                        )}
                        <div className={cn(
                            "p-3 rounded-lg max-w-xs md:max-w-sm",
                            message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                        )}>
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                        {message.role === 'user' && (
                            <Avatar className="h-8 w-8">
                                <AvatarFallback><User /></AvatarFallback>
                            </Avatar>
                        )}
                    </div>
                ))}
                 {loading && (
                    <div className="flex items-start gap-3 justify-start">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback><Bot /></AvatarFallback>
                        </Avatar>
                        <div className="p-3 rounded-lg bg-muted">
                            <Loader className="animate-spin h-5 w-5 text-muted-foreground" />
                        </div>
                    </div>
                )}
            </div>
        </ScrollArea>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2">
            <FormField
                control={form.control}
                name="query"
                render={({ field }) => (
                <FormItem className="flex-grow">
                    <FormControl>
                    <Input placeholder="Type your question..." {...field} disabled={loading} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
            <Button type="submit" disabled={loading} size="icon">
                <Send className="h-4 w-4" />
            </Button>
            </form>
        </Form>
    </div>
  );
}
