export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'staff' | 'student';
  name: string;
  studentId?: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  time: string;
  status: 'present' | 'absent';
  scannedBy?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => void;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'staff' | 'student';
  studentId?: string;
}