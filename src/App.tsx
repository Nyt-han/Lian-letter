import { useState } from 'react';
import { buildSpecialLetter, getActiveUser, signOutAccount } from './lib/storage';
import { UserProfile } from './types';
import { AuthPage } from './components/AuthPage';
import { DearlyHome } from './components/DearlyHome';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => getActiveUser());

  const handleAuthenticated = (profile: UserProfile) => {
    setUser(profile);
  };

  const handleLock = () => {
    signOutAccount();
    setUser(null);
  };

  if (!user) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  return <DearlyHome letter={buildSpecialLetter(user.id)} onLock={handleLock} />;
}
