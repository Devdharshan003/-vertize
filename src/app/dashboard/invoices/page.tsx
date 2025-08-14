
"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, FileText, CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useActivity } from "@/hooks/use-activity";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";


export default function InvoicesPage() {
  const { invoices, updateInvoiceStatus } = useActivity();
  const { toast } = useToast();
  const { role } = useAuth();
  const isPublisher = role === 'publisher';

  const handlePayInvoice = (invoiceId: string) => {
    updateInvoiceStatus(invoiceId, 'Paid');
    const invoice = invoices.find(inv => inv.id === invoiceId);
    if(invoice) {
        toast({
            title: "Payment Successful",
            description: `Invoice ${invoice.id} has been marked as paid.`,
            variant: "success",
        });
    }
  };
  
  const downloadInvoicePDF = (invoice: import("@/hooks/use-activity").Invoice) => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text("Invoice", 14, 22);
    doc.setFontSize(12);
    doc.text(`Invoice ID: ${invoice.id}`, 14, 32);
    doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 14, 38);
    doc.text(`Status: ${invoice.status}`, 14, 44);

    (doc as any).autoTable({
      startY: 50,
      head: [['Campaign/Item', 'Amount']],
      body: [[invoice.campaign, `₹${invoice.amount.toFixed(2)}`]],
      foot: [['Total', `₹${invoice.amount.toFixed(2)}`]],
      theme: 'striped'
    });

    doc.save(`Invoice-${invoice.id}.pdf`);
  };

  const downloadInvoicesXLSX = () => {
    const worksheet = XLSX.utils.json_to_sheet(invoices.map(i => ({
        "Invoice ID": i.id,
        "Campaign": i.campaign,
        "Date": new Date(i.date).toLocaleDateString(),
        "Amount": i.amount,
        "Status": i.status
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Invoices");
    XLSX.writeFile(workbook, "invoices.xlsx");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">Invoices</h1>
          <p className="text-muted-foreground">
            {isPublisher ? "Manage invoices for your sold ad spaces." : "Manage and track your campaign invoices."}
          </p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" onClick={downloadInvoicesXLSX} disabled={invoices.length === 0}>
              <Download className="mr-2 h-4 w-4" />
              Download XLSX
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
          <CardDescription>
            {isPublisher ? "A record of all your generated sales invoices." : "A record of all your purchases and generated invoices."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice ID</TableHead>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.id}</TableCell>
                      <TableCell>{invoice.campaign}</TableCell>
                      <TableCell>{new Date(invoice.date).toLocaleDateString()}</TableCell>
                      <TableCell>₹{invoice.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={invoice.status === 'Paid' ? 'success' : invoice.status === 'Pending' ? 'warning' : 'destructive'}>
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {invoice.status === 'Paid' ? 
                          <Button variant="outline" size="sm" onClick={() => downloadInvoicePDF(invoice)}><Download className="mr-2 h-4 w-4" /> PDF</Button> :
                          isPublisher ? 
                          <Badge variant="outline">Awaiting Payment</Badge> :
                          <Button size="sm" onClick={() => handlePayInvoice(invoice.id)}><CreditCard className="mr-2 h-4 w-4"/>Pay Now</Button>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
             <div className="text-center py-16 border-2 border-dashed rounded-lg">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No invoices found</h3>
                <p className="mt-1 text-muted-foreground">Your invoices will appear here once you make a purchase or sale.</p>
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
