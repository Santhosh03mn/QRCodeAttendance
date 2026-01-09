import React from 'react';
import QRCode from 'react-qr-code';
import { useAuth } from '../context/AuthContext';
import { Download } from 'lucide-react';

const QRCodeGenerator: React.FC = () => {
  const { user } = useAuth();

  const qrValue = JSON.stringify({
    studentId: user?.studentId,
    name: user?.name,
    id: user?.id
  });

  const downloadQR = () => {
    const svg = document.getElementById('qr-code');
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL('image/png');
        
        const downloadLink = document.createElement('a');
        downloadLink.download = `qr-code-${user?.studentId}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      
      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">My QR Code</h2>
        <p className="text-gray-600">Your unique QR code for attendance</p>
      </div>

      <div className="max-w-md mx-auto">
        <div className="bg-white border-2 border-gray-200 rounded-lg p-8 text-center shadow-sm">
          <div className="mb-6">
            <QRCode
              id="qr-code"
              size={200}
              style={{ height: "auto", maxWidth: "100%", width: "100%" }}
              value={qrValue}
              viewBox={`0 0 200 200`}
              className="mx-auto border border-gray-100 rounded-lg"
            />
          </div>
          
          <div className="space-y-2 mb-6">
            <h3 className="font-semibold text-gray-900">{user?.name}</h3>
            <p className="text-sm text-gray-600">Student ID: {user?.studentId}</p>
          </div>

          <button
            onClick={downloadQR}
            className="flex items-center justify-center space-x-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Download QR Code</span>
          </button>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">Instructions:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Keep this QR code accessible on your phone</li>
            <li>• Show it to staff for attendance scanning</li>
            <li>• Download and print if needed</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default QRCodeGenerator;