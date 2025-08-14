
"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LifeBuoy } from "lucide-react"
import { SupportChatClient } from "@/components/support-chat-client"

const faqs = [
    {
        question: "How do I create a new campaign?",
        answer: "To create a new campaign, navigate to the 'Campaigns' page from the sidebar and click the 'Create New Campaign' button. Fill in the required details like name, goal, and budget, and your campaign will be launched."
    },
    {
        question: "How does the AI Optimizer work?",
        answer: "The AI Optimizer uses a large language model to analyze your campaign goals, target audience, and budget. It then suggests the most effective ad placements, both online and offline, to maximize your return on investment."
    },
    {
        question: "How do I pay an invoice?",
        answer: "Go to the 'Invoices' page. You will see a list of all your invoices. For any 'Pending' invoice, you can click the 'Pay Now' button. This will simulate a payment and mark the invoice as 'Paid'."
    },
    {
        question: "How do I list a new ad space in the marketplace?",
        answer: "If you are a publisher, navigate to the 'My Listings' or 'My Ad Slots' page. Click the 'Create New Listing/Slot' button and fill out the form with details about the ad space, such as location, type, and price."
    },
    {
        question: "Can I change my account role?",
        answer: "Account roles (Advertiser/Publisher) are set at sign-up and cannot be changed later. If you need to operate as a different role, you will need to create a new account."
    }
]

export default function SupportPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><LifeBuoy /> Support Center</h1>
        <p className="text-muted-foreground">
          Get help with your account, find answers to common questions, and contact us.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-4">
           <Card>
                <CardHeader>
                    <CardTitle>Frequently Asked Questions</CardTitle>
                    <CardDescription>Find quick answers to common questions.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                       {faqs.map((faq, index) => (
                         <AccordionItem key={index} value={`item-${index + 1}`}>
                            <AccordionTrigger>{faq.question}</AccordionTrigger>
                            <AccordionContent>
                            {faq.answer}
                            </AccordionContent>
                        </AccordionItem>
                       ))}
                    </Accordion>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-4">
             <Card className="lg:sticky lg:top-20">
                <CardHeader>
                    <CardTitle>AI Support Assistant</CardTitle>
                    <CardDescription>Can't find an answer? Ask our AI assistant.</CardDescription>
                </CardHeader>
                <CardContent>
                    <SupportChatClient faqs={faqs} />
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
