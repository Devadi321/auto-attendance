import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

export type AttendanceRecord = {
  id: string;
  student_name: string;
  roll_no: string;
  class_id: string;
  qr_code_id: string; // The session it was marked under
  timestamp: number;
};

type AttendanceContextType = {
  records: AttendanceRecord[];
  markAttendance: (student_name: string, roll_no: string, class_id: string, qr_code_id: string) => { success: boolean; message: string };
};

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

export const AttendanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('mockAttendance');
    if (stored) {
      setRecords(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('mockAttendance', JSON.stringify(records));
  }, [records]);

  const markAttendance = (student_name: string, roll_no: string, class_id: string, qr_code_id: string) => {
    // Check for duplicates: same class, same roll_no, today (or same qr session)
    // To be safer, block duplicate roll numbers within the same specific QR session.
    const isDuplicate = records.some(
      (r) => r.class_id === class_id && r.qr_code_id === qr_code_id && r.roll_no.toLowerCase() === roll_no.toLowerCase()
    );

    if (isDuplicate) {
      return { success: false, message: 'Attendance already marked for this roll number.' };
    }

    const newRecord: AttendanceRecord = {
      id: uuidv4(),
      student_name,
      roll_no,
      class_id,
      qr_code_id,
      timestamp: Date.now(),
    };

    setRecords((prev) => [...prev, newRecord]);
    return { success: true, message: 'Attendance marked successfully!' };
  };

  return (
    <AttendanceContext.Provider value={{ records, markAttendance }}>
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (context === undefined) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
};
