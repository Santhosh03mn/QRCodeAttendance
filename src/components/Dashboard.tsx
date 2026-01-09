import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, Calendar, CheckCircle, Clock } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const getStats = () => {
    const attendanceRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    const totalStudents = users.filter((u: any) => u.role === 'student').length;
    const todayAttendance = attendanceRecords.filter((record: any) => 
      record.date === new Date().toISOString().split('T')[0]
    ).length;

    return { totalStudents, todayAttendance, totalRecords: attendanceRecords.length };
  };

  const stats = getStats();

  const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string; color: string }> = 
    ({ icon, title, value, color }) => (
      <div className="bg-white p-6 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
        <div className="flex items-center">
          <div className={`flex-shrink-0 ${color}`}>
            {icon}
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="text-3xl font-bold text-gray-900">{value}</dd>
            </dl>
          </div>
        </div>
      </div>
    );

  const renderDashboard = () => {
    if (user?.role === 'admin') {
      return (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <StatCard
              icon={<Users className="h-8 w-8" />}
              title="Total Students"
              value={stats.totalStudents.toString()}
              color="text-blue-600"
            />
            <StatCard
              icon={<CheckCircle className="h-8 w-8" />}
              title="Today's Attendance"
              value={stats.todayAttendance.toString()}
              color="text-green-600"
            />
            <StatCard
              icon={<Calendar className="h-8 w-8" />}
              title="Total Records"
              value={stats.totalRecords.toString()}
              color="text-purple-600"
            />
          </div>
          <div className="text-center py-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Welcome, Administrator</h3>
            <p className="text-gray-600">Manage users and view comprehensive attendance reports.</p>
          </div>
        </>
      );
    } else if (user?.role === 'staff') {
      return (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <StatCard
              icon={<CheckCircle className="h-8 w-8" />}
              title="Today's Scanned"
              value={stats.todayAttendance.toString()}
              color="text-green-600"
            />
            <StatCard
              icon={<Clock className="h-8 w-8" />}
              title="Total Scanned"
              value={stats.totalRecords.toString()}
              color="text-orange-600"
            />
          </div>
          <div className="text-center py-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Welcome, {user.name}</h3>
            <p className="text-gray-600">Scan QR codes to mark student attendance quickly and accurately.</p>
          </div>
        </>
      );
    } else {
      const myAttendance = JSON.parse(localStorage.getItem('attendanceRecords') || '[]')
        .filter((record: any) => record.studentId === user?.studentId);
      
      return (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <StatCard
              icon={<CheckCircle className="h-8 w-8" />}
              title="Present Days"
              value={myAttendance.filter((r: any) => r.status === 'present').length.toString()}
              color="text-green-600"
            />
            <StatCard
              icon={<Calendar className="h-8 w-8" />}
              title="Total Records"
              value={myAttendance.length.toString()}
              color="text-blue-600"
            />
          </div>
          <div className="text-center py-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Welcome, {user.name}</h3>
            <p className="text-gray-600">Student ID: {user.studentId}</p>
            <p className="text-gray-500 mt-2">View your QR code and attendance records.</p>
          </div>
        </>
      );
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h2>
        <p className="text-gray-600">Overview of attendance system</p>
      </div>
      {renderDashboard()}
    </div>
  );
};

export default Dashboard;