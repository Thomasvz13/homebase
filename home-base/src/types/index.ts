import { Timestamp } from 'firebase/firestore';

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL: string;
  createdAt: Date | Timestamp;
  familyIds: string[];
}

export interface Family {
  id: string;
  name: string;
  photoURL: string;
  createdBy: string;
  createdAt: Date | Timestamp;
  members: FamilyMember[];
  inviteCode: string;
}

export interface FamilyMember {
  userId: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'Beheerder' | 'Member';
  joinedAt: Date | Timestamp;
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage?: string;
  lastMessageTime?: Date | Timestamp;
  createdAt: Date | Timestamp;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt?: Date;
  read: boolean;
}

export type RootStackParamList = {
  Auth: undefined;
  CreateAccount: undefined;
  SetupProfile: undefined;
  FamilyChoice: undefined;
  CreateFamily: undefined;
  JoinFamily: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  Favorites: undefined;
  Notifications: undefined;
  Profile: undefined;
};
