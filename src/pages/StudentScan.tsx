import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useClasses } from '../contexts/ClassesContext';
import { useAttendance } from '../contexts/AttendanceContext';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export const StudentScan: React.FC = () => {
  const [searchParams] = useSearchParams();
  const classId = searchParams.get('class');
  const qrId = searchParams.get('qr');

  const { classes, activeQRs } = useClasses();
  const { markAttendance } = useAttendance();

  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  // Validate the QR session
  const cls = classes.find((c) => c.id === classId);
  const isValidSession = classId && qrId && activeQRs[classId]?.id === qrId;

  if (!classId || !qrId || !cls) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center max-w-md w-full border border-gray-100">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900">Invalid Link</h2>
          <p className="text-gray-600 mt-2">This attendance link is broken or invalid.</p>
        </div>
      </div>
    );
  }

  if (!isValidSession) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center max-w-md w-full border border-gray-100">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900">Session Expired</h2>
          <p className="text-gray-600 mt-2">The QR code session has expired. Please ask your teacher to generate a new one.</p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center max-w-md w-full border border-gray-100">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900">Success!</h2>
          <p className="text-gray-600 mt-2">Your attendance has been recorded successfully.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && rollNo.trim()) {
      setStatus('loading');
      
      // Simulate network request delay for UX Polish
      await new Promise(r => setTimeout(r, 800));
      
      const result = markAttendance(name.trim(), rollNo.trim(), classId, qrId);
      
      if (result.success) {
        toast.success(result.message);
        setStatus('success');
      } else {
        toast.error(result.message);
        setStatus('idle');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-sm max-w-md w-full border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{cls.name}</h1>
          <p className="text-gray-600 mt-2">Mark your attendance</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              placeholder="e.g. John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={status === 'loading'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
            />
          </div>
          
          <div>
            <label htmlFor="rollNo" className="block text-sm font-medium text-gray-700 mb-1">
              Roll Number
            </label>
            <input
              id="rollNo"
              type="text"
              required
              placeholder="e.g. CS101-042"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              disabled={status === 'loading'}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm flex items-center justify-center disabled:opacity-70"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Attendance'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
