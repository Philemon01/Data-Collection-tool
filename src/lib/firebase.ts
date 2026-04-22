// Mocking Firebase services to run without a real backend connection
export interface UserProfile {
  uid: string;
  email: string;
  role: 'Admin' | 'Clerk';
  updatedAt: any;
}

// Local storage keys
const LISTORAGE_KEY = 'unified_gateway_data';

// Initial internal state for "Offline" mode
let currentUser: any = null;
let profile: UserProfile | null = null;

// Mock Auth
export const auth = {
  currentUser: null as any,
};

export const signIn = async () => {
  // Simulate a successful login with a demo user
  const demoUser = {
    uid: 'local-user-id',
    email: 'demo@riversstate.gov',
    displayName: 'Demo Personnel',
  };
  currentUser = demoUser;
  profile = {
    uid: demoUser.uid,
    email: demoUser.email,
    role: 'Admin', // Give admin access by default in offline mode
    updatedAt: new Date(),
  };
  return demoUser;
};

export const logout = () => {
  currentUser = null;
  profile = null;
};

export const onAuthStateChanged = (auth: any, callback: (user: any) => void) => {
  // Simple trigger for demo
  setTimeout(() => callback(currentUser), 100);
  return () => {};
};

// Mock Profile Fetching
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  return profile;
}

// Mock Data Storage (Local Storage)
export const getLocalData = (): any[] => {
  const data = localStorage.getItem(LISTORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveLocalData = (item: any) => {
  const data = getLocalData();
  const newItem = {
    ...item,
    id: Math.random().toString(36).substr(2, 9),
    createdAt: { toDate: () => new Date() } // Mock Firestore timestamp
  };
  data.push(newItem);
  localStorage.setItem(LISTORAGE_KEY, JSON.stringify(data));
  return newItem;
};

export const deleteLocalData = (id: string) => {
  const data = getLocalData().filter(item => item.id !== id);
  localStorage.setItem(LISTORAGE_KEY, JSON.stringify(data));
};
