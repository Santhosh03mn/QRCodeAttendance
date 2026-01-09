import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import QRCodeGenerator from './components/QRCodeGenerator';
import QRScannerComponent from './components/QRScanner';
import AttendanceView from './components/AttendanceView';
import UserManagement from './components/UserManagement';
import Auth from './components/Auth';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Initialize demo data
  useEffect(() => {
    const initializeData = () => {
      const existingUsers = localStorage.getItem('users');
      if (!existingUsers) {
        const demoUsers = [
          {
            id: '1',
            username: 'admin',
            email: 'admin@example.com',
            name: 'System Administrator',
            role: 'admin',
            createdAt: new Date().toISOString(),
          },
          {
            id: '2',
            username: 'staff',
            email: 'staff@example.com',
            name: 'Teaching Staff',
            role: 'staff',
            createdAt: new Date().toISOString(),
          },
          {
            id: '3',
            username: 'student',
            email: 'student@example.com',
            name: 'John Student',
            role: 'student',
            studentId: 'STU20240001',
            createdAt: new Date().toISOString(),
          },
        ];
        localStorage.setItem('users', JSON.stringify(demoUsers));
      }

      // Initialize sample attendance records
      const existingRecords = localStorage.getItem('attendanceRecords');
      if (!existingRecords) {
        const today = new Date().toISOString().split('T')[0];
        const sampleRecords = [
          {
            id: '1',
            studentId: 'STU20240001',
            studentName: 'John Student',
            date: today,
            time: '09:00:00',
            status: 'present',
            scannedBy: 'Teaching Staff',
          },
        ];
        localStorage.setItem('attendanceRecords', JSON.stringify(sampleRecords));
      }
    };

    initializeData();
  }, []);

  if (!user) {
    return <Auth />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'qr-code':
        return <QRCodeGenerator />;
      case 'scan':
        return <QRScannerComponent />;
      case 'attendance':
      case 'my-attendance':
        return <AttendanceView />;
      case 'users':
        return <UserManagement />;
      case 'reports':
        return <AttendanceView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;