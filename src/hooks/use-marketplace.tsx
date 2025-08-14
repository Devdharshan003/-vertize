
"use client";

import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { useAuth } from './use-auth';

const initialPhysicalAds = [
    {
        id: 1,
        title: "Adyar Main Road Billboard",
        location: "Adyar, Chennai",
        type: "Billboard",
        price: 250000,
        priceUnit: "month",
        imageUrl: "https://placehold.co/600x400.png",
        aiHint: "city billboard",
        tags: ["High Traffic", "Prime Location"],
        status: "Available",
        publisherId: "publisher1_uid",
        bookedBy: null,
    },
    {
        id: 2,
        title: "T. Nagar Rooftop Banner",
        location: "T. Nagar, Chennai",
        type: "Rooftop",
        price: 150000,
        priceUnit: "month",
        imageUrl: "https://placehold.co/600x400.png",
        aiHint: "rooftop banner",
        tags: ["Shopping Hub", "High Visibility"],
        status: "Available",
        publisherId: "publisher1_uid",
        bookedBy: null,
    },
    {
        id: 3,
        title: "OMR Roadside Pillar Ad",
        location: "OMR, Chennai",
        type: "Pillar",
        price: 75000,
        priceUnit: "month",
        imageUrl: "https://placehold.co/600x400.png",
        aiHint: "roadside pillar",
        tags: ["IT Corridor"],
        status: "Available",
        publisherId: "publisher2_uid",
        bookedBy: null,
    },
    {
        id: 4,
        title: "Velachery Building Facade",
        location: "Velachery, Chennai",
        type: "Facade",
        price: 500000,
        priceUnit: "month",
        imageUrl: "https://placehold.co/600x400.png",
        aiHint: "building mural",
        tags: ["Residential Area", "Large Format"],
        status: "Available",
        publisherId: "publisher2_uid",
        bookedBy: null,
    },
    {
        id: 5,
        title: "Guindy Metro Station Poster",
        location: "Guindy, Chennai",
        type: "Transit",
        price: 100000,
        priceUnit: "week",
        imageUrl: "https://placehold.co/600x400.png",
        aiHint: "subway advertising",
        tags: ["Daily Commuters"],
        status: "Available",
        publisherId: "publisher1_uid",
        bookedBy: null,
    },
    {
        id: 6,
        title: "Phoenix Marketcity Digital Screen",
        location: "Velachery, Chennai",
        type: "Digital Screen",
        price: 200000,
        priceUnit: "month",
        imageUrl: "https://placehold.co/600x400.png",
        aiHint: "mall advertising",
        tags: ["High Footfall", "Digital"],
        status: "Available",
        publisherId: "publisher2_uid",
        bookedBy: null,
    },
];


const MARKETPLACE_STORAGE_KEY = 'vertize-marketplace-ads';

export type AdStatus = "Available" | "Booked";
export type PhysicalAd = {
  id: number;
  title: string;
  location: string;
  type: string;
  price: number;
  priceUnit: string;
  imageUrl: string;
  aiHint: string;
  tags: string[];
  status: AdStatus;
  publisherId: string;
  bookedBy: string | null;
};

type MarketplaceContextType = {
  ads: PhysicalAd[];
  addAd: (ad: Omit<PhysicalAd, 'id' | 'status' | 'publisherId' | 'bookedBy'>) => void;
  removeAd: (adId: number) => void;
  bookAd: (adId: number, advertiserId: string) => PhysicalAd | null;
  cancelBooking: (adId: number) => boolean;
  updateAd: (adId: number, updatedAd: Omit<PhysicalAd, 'id' | 'status' | 'publisherId' | 'bookedBy' | 'imageUrl'> & { imageUrl: string }) => void;
  getAdOwner: (adId: number) => string | null;
  isLoaded: boolean;
};

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

export const MarketplaceProvider = ({ children }: { children: ReactNode }) => {
  const [ads, setAds] = useState<PhysicalAd[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    try {
      const storedAds = localStorage.getItem(MARKETPLACE_STORAGE_KEY);
      if (storedAds) {
        setAds(JSON.parse(storedAds));
      } else {
        localStorage.setItem(MARKETPLACE_STORAGE_KEY, JSON.stringify(initialPhysicalAds));
        setAds(initialPhysicalAds);
      }
    } catch (error) {
      console.error("Failed to read marketplace ads from localStorage", error);
      setAds(initialPhysicalAds);
    } finally {
        setIsLoaded(true);
    }
  }, []);

  const updateAndPersistAds = (newAds: PhysicalAd[]) => {
      setAds(newAds);
      try {
        localStorage.setItem(MARKETPLACE_STORAGE_KEY, JSON.stringify(newAds));
      } catch (error) {
        console.error("Failed to save marketplace ads to localStorage", error);
      }
  }

  const addAd = useCallback((newAdData: Omit<PhysicalAd, 'id' | 'status' | 'publisherId' | 'bookedBy'>) => {
    if (!user) return;
    setAds(prevAds => {
      const newAd: PhysicalAd = {
        ...newAdData,
        id: prevAds.length > 0 ? Math.max(...prevAds.map(ad => ad.id)) + 1 : 1,
        status: 'Available',
        publisherId: user.uid,
        bookedBy: null
      };
      const newAds = [newAd, ...prevAds];
      updateAndPersistAds(newAds);
      return newAds;
    });
  }, [user]);

  const removeAd = useCallback((adId: number) => {
    setAds(prevAds => {
        const newAds = prevAds.filter(ad => ad.id !== adId);
        updateAndPersistAds(newAds);
        return newAds;
    });
  }, []);

  const bookAd = useCallback((adId: number, advertiserId: string): PhysicalAd | null => {
    let bookedAd: PhysicalAd | null = null;
    
    setAds(prevAds => {
        const newAds = prevAds.map(ad => {
            if (ad.id === adId && ad.status === 'Available') {
                bookedAd = { ...ad, status: "Booked", bookedBy: advertiserId };
                return bookedAd;
            }
            return ad;
        });

        if(bookedAd){
            updateAndPersistAds(newAds);
        }
        return newAds;
    });

    return bookedAd;
  }, []);
  
  const cancelBooking = useCallback((adId: number) => {
    let success = false;
    setAds(prevAds => {
        const newAds = prevAds.map(ad => {
            if (ad.id === adId) {
                success = true;
                return { ...ad, status: "Available", bookedBy: null };
            }
            return ad;
        });
        if(success) {
            updateAndPersistAds(newAds);
        }
        return newAds;
    });
    return success;
  }, []);

  const updateAd = useCallback((adId: number, updatedAdData: Omit<PhysicalAd, 'id' | 'status' | 'publisherId' | 'bookedBy' | 'imageUrl'> & { imageUrl: string }) => {
     setAds(prevAds => {
        const newAds = prevAds.map(ad =>
            ad.id === adId ? { ...ad, ...updatedAdData, id: ad.id } : ad
        );
        updateAndPersistAds(newAds);
        return newAds;
    });
  }, []);
  
  const getAdOwner = useCallback((adId: number): string | null => {
      const ad = ads.find(a => a.id === adId);
      return ad ? ad.publisherId : null;
  }, [ads]);

  return (
    <MarketplaceContext.Provider value={{ ads, addAd, removeAd, bookAd, cancelBooking, updateAd, getAdOwner, isLoaded }}>
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (context === undefined) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
