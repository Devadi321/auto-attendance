import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useClasses } from '../contexts/ClassesContext';
import { useAttendance } from '../contexts/AttendanceContext';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Clock, Download, Users } from 'lucide-react';
import toast from 'react-hot-toast';

export const ClassView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { classes, generateQR, activeQRs } = useClasses();
  const { records } = useAttendance();
  const [timeLeft, setTimeLeft] = useState<number>(0);

  const cls = classes.find((c) => c.id === id);
  const currentQR = id ? activeQRs[id] : undefined;

  // Filter records for this class and sort by timestamp descending
  const classRecords = records
    .filter((r) => r.class_id === id)
    .sort((a, b) => b.timestamp - a.timestamp);

  useEffect(() => {
    if (currentQR) {
      const updateTimer = () => {
        const remaining = Math.max(0, currentQR.expiresAt - Date.now());
        setTimeLeft(remaining);
      };
      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [currentQR]);

  if (!cls) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-900">Class not found</h2>
        <Link to="/dashboard" className="text-blue-600 hover:underline mt-4 inline-block">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const handleGenerateQR = () => {
    if (id) {
      generateQR(id);
      toast.success('QR Code session started! Valid for 5 minutes.');
    }
  };

  const handleExportCSV = () => {
    if (classRecords.length === 0) return;

    try {
      // CSV Header
      let csvContent = 'data:text/csv;charset=utf-8,';
      csvContent += 'Name,Roll Number,Date,Time\n';

      // CSV Rows
      classRecords.forEach((record) => {
        const dateObj = new Date(record.timestamp);
        const date = dateObj.toLocaleDateString();
        const time = dateObj.toLocaleTimeString();
        csvContent += `"${record.student_name}","${record.roll_no}","${date}","${time}"\n`;
      });

      // Create a link and trigger download
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `${cls.name}_attendance_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Attendance records exported successfully.');
    } catch (error) {
      toast.error('Failed to export records.');
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{cls.name}</h1>
        </div>
        <button
          onClick={handleExportCSV}
          disabled={classRecords.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: QR Code Section */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center min-h-[350px]">
            {!currentQR ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">Start Session</h2>
                <p className="text-gray-600 text-sm">
                  Generate a 5-minute auto-expiring QR code for students to scan.
                </p>
                <button
                  onClick={handleGenerateQR}
                  className="mt-6 w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
                >
                  Generate QR Code
                </button>
              </div>
            ) : (
              <div className="text-center space-y-6 flex flex-col items-center w-full">
                <div className="inline-block p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
                  <QRCodeSVG
                    value={`http://localhost:5173/scan?qr=${currentQR.id}&class=${cls.id}`}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                
                <div className="space-y-2 w-full">
                  <p className="text-sm font-medium text-gray-900">Scan to mark attendance</p>
                  <div className="flex items-center justify-center gap-2 text-red-600 font-mono text-lg bg-red-50 py-2 px-4 rounded-lg">
                    <Clock className="w-5 h-5" />
                    <span>Expires in {formatTime(timeLeft)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Attendance List Section */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-full flex flex-col">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Live Attendance
              </h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {classRecords.length} students
              </span>
            </div>
            
            <div className="flex-1 overflow-auto p-0">
              {classRecords.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 py-12">
                  <p>No attendance records yet.</p>
                  <p className="text-sm mt-1">Start a session and have students scan the QR code.</p>
                </div>
              ) : (
                <table className="w-full text-sm text-left text-gray-600">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th scope="col" className="px-6 py-4 font-medium">Student Name</th>
                      <th scope="col" className="px-6 py-4 font-medium">Roll Number</th>
                      <th scope="col" className="px-6 py-4 font-medium text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classRecords.map((record) => (
                      <tr key={record.id} className="bg-white border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                          {record.student_name}
                        </td>
                        <td className="px-6 py-4">
                          <span className="bg-gray-100 text-gray-800 text-xs font-mono px-2 py-1 rounded">
                            {record.roll_no}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap text-gray-500">
                          {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
