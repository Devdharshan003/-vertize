
"use client";

import { useState, useEffect, useCallback } from 'react';
import { auth } from '@/lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';

const ACTIVITY_STORAGE_KEY_PREFIX = 'vertize-activity-feed';
const INVOICE_STORAGE_KEY_PREFIX = 'vertize-invoices';
const MAX_ACTIVITIES = 10;

export type Activity = {
    id: string;
    type: 'login' | 'purchase' | 'invoice' | 'default';
    description: string;
    timestamp: string;
    userId: string;
};

export type Invoice = {
    id: string;
    campaign: string;
    date: string;
    amount: number;
    status: "Paid" | "Pending" | "Overdue";
    advertiserId: string;
    publisherId: string;
};


export function useActivity() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            setCurrentUser(user);
        });
        return () => unsubscribe();
    }, []);

    // Load all invoices from a shared key, then filter them for the current user.
    useEffect(() => {
        try {
            const allInvoices = localStorage.getItem(INVOICE_STORAGE_KEY_PREFIX);
            const parsedInvoices: Invoice[] = allInvoices ? JSON.parse(allInvoices) : [];
            if (currentUser) {
                const userInvoices = parsedInvoices.filter(inv => inv.advertiserId === currentUser.uid || inv.publisherId === currentUser.uid);
                setInvoices(userInvoices);
            } else {
                setInvoices([]);
            }
        } catch (error) {
            console.error("Failed to read invoices from localStorage", error);
            setInvoices([]);
        }
    }, [currentUser]);

    // Activities are user-specific
    useEffect(() => {
        if (!currentUser) {
            setActivities([]);
            return;
        };
        const activityKey = `${ACTIVITY_STORAGE_KEY_PREFIX}-${currentUser.uid}`;
        try {
            const storedActivities = localStorage.getItem(activityKey);
            setActivities(storedActivities ? JSON.parse(storedActivities) : []);
        } catch (error) {
            console.error("Failed to read from localStorage", error);
            setActivities([]);
        }
    }, [currentUser]);


    const logActivity = useCallback((activity: Omit<Activity, 'id' | 'timestamp' | 'userId'>, userId: string) => {
        const storageKey = `${ACTIVITY_STORAGE_KEY_PREFIX}-${userId}`;
        if (!storageKey) return;

        try {
            const newActivity: Activity = {
                ...activity,
                id: crypto.randomUUID(),
                timestamp: new Date().toISOString(),
                userId: userId,
            };

            const storedActivities = localStorage.getItem(storageKey);
            const currentActivities = storedActivities ? JSON.parse(storedActivities) : [];
            const updatedActivities = [newActivity, ...currentActivities].slice(0, MAX_ACTIVITIES);
            localStorage.setItem(storageKey, JSON.stringify(updatedActivities));
            
            if(currentUser?.uid === userId) {
                setActivities(updatedActivities);
            }

        } catch (error) {
            console.error("Failed to log activity to localStorage", error);
        }
    }, [currentUser?.uid]);
    
    const addInvoice = useCallback((invoiceData: Omit<Invoice, 'id' | 'date'>) => {
        try {
             const newInvoice: Invoice = {
                ...invoiceData,
                id: `INV-${String(Date.now()).slice(-6)}`,
                date: new Date().toISOString(),
            };
            
            // Add to the global list of invoices
            const allInvoices = JSON.parse(localStorage.getItem(INVOICE_STORAGE_KEY_PREFIX) || '[]');
            const updatedAllInvoices = [newInvoice, ...allInvoices];
            localStorage.setItem(INVOICE_STORAGE_KEY_PREFIX, JSON.stringify(updatedAllInvoices));
            
            // Update the state for the current user if they are involved
            if (currentUser && (newInvoice.advertiserId === currentUser.uid || newInvoice.publisherId === currentUser.uid)) {
                setInvoices(prevInvoices => [newInvoice, ...prevInvoices]);
            }

            // Log for advertiser
            logActivity({
                type: 'invoice',
                description: `New invoice <span class="font-semibold">${newInvoice.id}</span> created for <span class="font-semibold">${invoiceData.campaign}</span>.`
            }, invoiceData.advertiserId);

            // Log for publisher
             logActivity({
                type: 'invoice',
                description: `You received an order for <span class="font-semibold">${invoiceData.campaign}</span>. Invoice <span class="font-semibold">${newInvoice.id}</span> generated.`
            }, invoiceData.publisherId);


        } catch (error) {
             console.error("Failed to add invoice to localStorage", error);
        }

    }, [logActivity, currentUser]);

    const updateInvoiceStatus = useCallback((invoiceId: string, status: Invoice['status']) => {
        try {
            let updatedInvoice: Invoice | undefined;
            const allInvoices = JSON.parse(localStorage.getItem(INVOICE_STORAGE_KEY_PREFIX) || '[]');
            
            const updatedAllInvoices = allInvoices.map((inv: Invoice) => {
                 if (inv.id === invoiceId) {
                    updatedInvoice = { ...inv, status };
                    return updatedInvoice;
                }
                return inv;
            });
            localStorage.setItem(INVOICE_STORAGE_KEY_PREFIX, JSON.stringify(updatedAllInvoices));

            if (updatedInvoice) {
                 // Update local state for the current user
                setInvoices(prevInvoices => prevInvoices.map(inv => inv.id === invoiceId ? { ...inv, status } : inv));

                // Log for advertiser
                logActivity({
                    type: 'invoice',
                    description: `Invoice <span class="font-semibold">${(updatedInvoice as Invoice).id}</span> for <span class="font-semibold">${(updatedInvoice as Invoice).campaign}</span> was paid.`
                }, (updatedInvoice as Invoice).advertiserId);

                // Log for publisher
                logActivity({
                    type: 'invoice',
                    description: `Payment received for invoice <span class="font-semibold">${(updatedInvoice as Invoice).id}</span> (<span class="font-semibold">${(updatedInvoice as Invoice).campaign}</span>).`
                }, (updatedInvoice as Invoice).publisherId);
            }

        } catch (error) {
            console.error("Failed to update invoice status in localStorage", error);
        }
    }, [logActivity]);

    const removeInvoice = useCallback((campaignName: string, advertiserId: string) => {
        try {
            let removedInvoice: Invoice | null = null;
            const allInvoices = JSON.parse(localStorage.getItem(INVOICE_STORAGE_KEY_PREFIX) || '[]');

            const updatedAllInvoices = allInvoices.filter((inv: Invoice) => {
                if (inv.campaign === campaignName && inv.status === "Pending" && inv.advertiserId === advertiserId) {
                    removedInvoice = inv;
                    return false;
                }
                return true;
            });
            localStorage.setItem(INVOICE_STORAGE_KEY_PREFIX, JSON.stringify(updatedAllInvoices));

             // Update local state
            if (removedInvoice) {
                setInvoices(prev => prev.filter(inv => inv.id !== (removedInvoice as Invoice).id));
                logActivity({
                    type: 'invoice',
                    description: `Invoice for <span class="font-semibold">${campaignName}</span> was voided due to cancellation.`
                }, (removedInvoice as Invoice).advertiserId);
                logActivity({
                    type: 'invoice',
                    description: `Booking for <span class="font-semibold">${campaignName}</span> was canceled. Invoice voided.`
                }, (removedInvoice as Invoice).publisherId);
            }

        } catch (error) {
            console.error("Failed to remove invoice from localStorage", error);
        }
    }, [logActivity]);


    return { activities, logActivity, invoices, addInvoice, updateInvoiceStatus, removeInvoice };
}
