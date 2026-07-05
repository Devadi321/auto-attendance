import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from './AuthContext';

export type ClassModel = {
  id: string;
  name: string;
  teacher_id: string;
};

export type QRCodeSession = {
  id: string;
  class_id: string;
  expiresAt: number; // timestamp
};

type ClassesContextType = {
  classes: ClassModel[];
  createClass: (name: string) => ClassModel;
  activeQRs: Record<string, QRCodeSession>;
  generateQR: (class_id: string) => QRCodeSession;
  clearExpiredQRs: () => void;
};

const ClassesContext = createContext<ClassesContextType | undefined>(undefined);

export const ClassesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [classes, setClasses] = useState<ClassModel[]>([]);
  const [activeQRs, setActiveQRs] = useState<Record<string, QRCodeSession>>({});

  // Load from local storage
  useEffect(() => {
    const storedClasses = localStorage.getItem('mockClasses');
    if (storedClasses) {
      setClasses(JSON.parse(storedClasses));
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('mockClasses', JSON.stringify(classes));
  }, [classes]);

  const createClass = (name: string) => {
    if (!user) throw new Error('Must be logged in');
    const newClass: ClassModel = {
      id: uuidv4(),
      name,
      teacher_id: user.id,
    };
    setClasses((prev) => [...prev, newClass]);
    return newClass;
  };

  const generateQR = (class_id: string) => {
    const newSession: QRCodeSession = {
      id: uuidv4(),
      class_id,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    };
    setActiveQRs((prev) => ({ ...prev, [class_id]: newSession }));
    return newSession;
  };

  const clearExpiredQRs = () => {
    setActiveQRs((prev) => {
      const now = Date.now();
      const next = { ...prev };
      let changed = false;
      Object.keys(next).forEach((key) => {
        if (next[key].expiresAt <= now) {
          delete next[key];
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  };

  // Poll every second to clear expired QRs
  useEffect(() => {
    const interval = setInterval(() => {
      clearExpiredQRs();
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <ClassesContext.Provider value={{ classes, createClass, activeQRs, generateQR, clearExpiredQRs }}>
      {children}
    </ClassesContext.Provider>
  );
};

export const useClasses = () => {
  const context = useContext(ClassesContext);
  if (context === undefined) {
    throw new Error('useClasses must be used within a ClassesProvider');
  }
  return context;
};
