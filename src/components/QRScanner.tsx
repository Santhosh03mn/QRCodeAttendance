import React, { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';
import { useAuth } from '../context/AuthContext';
import { AttendanceRecord } from '../types';
import { Camera, CameraOff, CheckCircle, AlertCircle } from 'lucide-react';

const QRScannerComponent: React.FC = () => {
  const { user } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scanner, setScanner] = useState<QrScanner | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [recentScans, setRecentScans] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const loadRecentScans = () => {
      const records = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
      const today = new Date().toISOString().split('T')[0];
      const todayScans = records.filter((record: AttendanceRecord) => record.date === today);
      setRecentScans(todayScans.slice(0, 10)); // Show last 10 scans
    };

    loadRecentScans();
    const interval = setInterval(loadRecentScans, 1000);
    return () => clearInterval(interval);
  }, []);

  const startScanning = async () => {
    if (videoRef.current) {
      try {
        const qrScanner = new QrScanner(
          videoRef.current,
          (result) => handleScan(result.data),
          {
            highlightScanRegion: true,
            highlightCodeOutline: true,
          }
        );
        
        await qrScanner.start();
        setScanner(qrScanner);
        setIsScanning(true);
        setMessage(null);
      } catch (error) {
        setMessage({ type: 'error', text: 'Camera access denied or not available' });
      }
    }
  };

  const stopScanning = () => {
    if (scanner) {
      scanner.stop();
      scanner.destroy();
      setScanner(null);
      setIsScanning(false);
    }
  };

  const handleScan = (data: string) => {
    try {
      const qrData = JSON.parse(data);
      if (qrData.studentId && qrData.name) {
        markAttendance(qrData);
      } else {
        setMessage({ type: 'error', text: 'Invalid QR code format' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Invalid QR code data' });
    }
  };

  const markAttendance = (studentData: any) => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentTime = now.toLocaleTimeString();

    const existingRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    
    // Check if already marked today
    const alreadyMarked = existingRecords.some(
      (record: AttendanceRecord) => 
        record.studentId === studentData.studentId && record.date === today
    );

    if (alreadyMarked) {
      setMessage({ type: 'error', text: `${studentData.name} already marked present today` });
      return;
    }

    const newRecord: AttendanceRecord = {
      id: Date.now().toString(),
      studentId: studentData.studentId,
      studentName: studentData.name,
      date: today,
      time: currentTime,
      status: 'present',
      scannedBy: user?.name,
    };

    existingRecords.push(newRecord);
    localStorage.setItem('attendanceRecords', JSON.stringify(existingRecords));
    
    setMessage({ type: 'success', text: `${studentData.name} marked present successfully` });
    setRecentScans([newRecord, ...recentScans.slice(0, 9)]);

    // Auto-hide success message after 3 seconds
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Scan QR Code</h2>
        <p className="text-gray-600">Scan student QR codes to mark attendance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Scanner Section */}
        <div className="space-y-4">
          <div className="bg-gray-900 rounded-lg overflow-hidden aspect-square max-w-md mx-auto relative">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
            />
            {!isScanning && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-800 bg-opacity-75">
                <div className="text-center text-white">
                  <Camera className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Camera Ready</p>
                  <p className="text-sm opacity-75">Click start to begin scanning</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-center space-x-4">
            {!isScanning ? (
              <button
                onClick={startScanning}
                className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                <Camera className="h-5 w-5" />
                <span>Start Scanning</span>
              </button>
            ) : (
              <button
                onClick={stopScanning}
                className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
              >
                <CameraOff className="h-5 w-5" />
                <span>Stop Scanning</span>
              </button>
            )}
          </div>

          {message && (
            <div className={`p-4 rounded-lg border ${
              message.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <div className="flex items-center space-x-2">
                {message.type === 'success' ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <span className="font-medium">{message.text}</span>
              </div>
            </div>
          )}
        </div>

        {/* Recent Scans */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Today's Scans</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentScans.length > 0 ? (
              recentScans.map((record) => (
                <div key={record.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{record.studentName}</div>
                    <div className="text-sm text-gray-500">ID: {record.studentId}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-green-600">{record.time}</div>
                    <div className="text-xs text-gray-500">{record.status}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Camera className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No scans today</p>
                <p className="text-sm">Start scanning to see records here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRScannerComponent;