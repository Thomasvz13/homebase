# Home Base - Familie Management App

## 📱 Project Overview

Home Base is een cross-platform (web, iOS, Android) familie management app gebouwd met React Native Expo. De app stelt families in staat om te communiceren via real-time chat, foto's te delen, en familieleden te beheren met rol-gebaseerde rechten.

**Status:** ✅ Volledig functioneel - Web versie draait op poort 5000

## 🎯 Huidige Features

### ✅ Voltooid
- **Authenticatie Systeem**
  - Email/wachtwoord login met Firebase Authentication
  - Account aanmaken met validatie
  - Wachtwoord reset functionaliteit  
  - Persistente sessies (blijf ingelogd)
  - Profile setup met naam en profielfoto upload

- **Familie Management**
  - Families aanmaken met foto en uitnodigingscode
  - Families joinen via invite code
  - Maximum 2 families per gebruiker
  - Rol-gebaseerde rechten (Beheerder / Member)
  - Familie wisselen tussen actieve families
  - Beheerders kunnen members verwijderen

- **Real-time Chat**
  - 1-op-1 messaging tussen familieleden
  - Chat lijst met laatst ontvangen berichten
  - Duplicate chat preventie (hergebruik bestaande chats)
  - Message history met timestamps
  - Real-time updates via Firestore

- **UI/UX**
  - Oranje thema (#F0714E) met gradient designs
  - Volledig responsive layout
  - Alle schermen zijn scrollbaar (AuthScreen, CreateAccountScreen, SetupProfileScreen, CreateFamilyScreen, JoinFamilyScreen)
  - Bottom navigation met 5 tabs
  - Smooth animaties en transitions

### 🔧 Recent Gefixt (November 2, 2025)
1. **Web Compatibility voor Cloudinary Uploads**
   - Platform-specifieke FormData handling (blob voor web, URI voor native)
   - Image uploads werken nu op alle platforms

2. **Dubbele Chats Preventie**
   - Firestore query check voor bestaande participant pairs
   - Hergebruik van bestaande chat threads

3. **TypeScript Type Safety**
   - Date | Timestamp union types voor Firestore data
   - Helper functies voor timestamp conversie
   - Geen type casting meer nodig

4. **ScrollView Implementatie**
   - Alle auth en setup schermen zijn nu scrollbaar
   - KeyboardAvoidingView voor iOS en Android
   - Betere UX op kleinere schermen

## 🏗️ Tech Stack

### Frontend
- **Framework:** React Native met Expo SDK
- **Language:** TypeScript
- **Navigation:** React Navigation (Stack + Bottom Tabs)
- **UI Components:** React Native core + Expo Linear Gradient
- **State Management:** React Context API

### Backend Services
- **Authentication:** Firebase Authentication
- **Database:** Firebase Firestore (real-time)
- **Image Storage:** Cloudinary
- **Hosting:** Expo web build (port 5000)

## 📂 Project Structuur

```
home-base/
├── src/
│   ├── context/
│   │   └── AuthContext.tsx          # Auth state & user management
│   ├── navigation/
│   │   └── AppNavigator.tsx         # Stack & Tab navigation
│   ├── screens/
│   │   ├── AuthScreen.tsx           # Login scherm
│   │   ├── CreateAccountScreen.tsx  # Registratie
│   │   ├── SetupProfileScreen.tsx   # Profiel setup
│   │   ├── FamilyChoiceScreen.tsx   # Create/Join familie keuze
│   │   ├── CreateFamilyScreen.tsx   # Familie aanmaken
│   │   ├── JoinFamilyScreen.tsx     # Familie joinen
│   │   ├── HomeScreen.tsx           # Familie overzicht
│   │   ├── ContactsScreen.tsx       # Familieleden lijst
│   │   ├── ChatListScreen.tsx       # Chat overzicht
│   │   ├── ChatDetailScreen.tsx     # 1-op-1 chat
│   │   └── SettingsScreen.tsx       # Profiel & families beheren
│   ├── services/
│   │   ├── firebase.ts              # Firebase config & exports
│   │   └── cloudinary.ts            # Image upload service
│   ├── types/
│   │   └── index.ts                 # TypeScript interfaces
│   └── utils/
│       ├── colors.ts                # Thema kleuren
│       └── dateHelpers.ts           # Timestamp conversie helpers
├── App.tsx                          # Root component
├── package.json                     # Dependencies
└── .env.example                     # Environment variables template
```

## 🎨 Design Systeem

### Kleuren
- **Primary:** `#F0714E` (Oranje)
- **Primary Dark:** `#E85D32`
- **Gradients:** 
  - Orange: `#FF8A65`
  - Pink: `#F48FB1`
  - Purple: `#CE93D8`
- **Text:** `#2C3E50`
- **Background:** `#F5F5F5`

### Typography
- **Titles:** 32px, bold
- **Subtitles:** 14px, regular
- **Body:** 16px, regular
- **Labels:** 12px, medium

## 🗄️ Database Schema (Firestore)

### Collections

**users/**
```typescript
{
  id: string
  email: string
  displayName: string
  photoURL: string
  createdAt: Date | Timestamp
  familyIds: string[]  // max 2
}
```

**families/**
```typescript
{
  id: string
  name: string
  photoURL: string
  createdBy: string
  createdAt: Date | Timestamp
  inviteCode: string  // 6 char uppercase
  members: FamilyMember[]
}

interface FamilyMember {
  userId: string
  email: string
  displayName: string
  photoURL: string
  role: 'Beheerder' | 'Member'
  joinedAt: Date | Timestamp
}
```

**chats/**
```typescript
{
  id: string
  participants: string[]  // sorted user IDs
  lastMessage?: string
  lastMessageTime?: Date | Timestamp
  createdAt: Date | Timestamp
}

// Subcollection: messages
{
  id: string
  chatId: string
  senderId: string
  text: string
  createdAt?: Date
  read: boolean
}
```

## 🔐 Environment Variables

Vereiste secrets (zie `.env.example`):

```bash
# Firebase Configuration
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

# Cloudinary Configuration
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
```

## 🚀 Development

### Installatie
```bash
cd home-base
npm install
```

### Run Web App
```bash
npm run web
```
App draait op: http://localhost:5000

### Run op andere platforms
```bash
npm run ios      # iOS simulator (macOS only)
npm run android  # Android emulator
```

## 📝 User Flow

1. **Onboarding**
   - Login of Create Account
   - Setup profiel (naam + foto)
   - Create of Join familie

2. **Main App**
   - Home: Bekijk actieve familie
   - Contacts: Zie familieleden, start chats
   - Chats: Real-time messaging
   - Settings: Profiel bewerken, families beheren

## 🔒 Security & Permissions

### Firebase Security Rules (aanbevolen)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    match /families/{familyId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth.uid in resource.data.members.map(m => m.userId);
    }
    
    match /chats/{chatId} {
      allow read: if request.auth.uid in resource.data.participants;
      allow create: if request.auth != null;
      allow update: if request.auth.uid in resource.data.participants;
      
      match /messages/{messageId} {
        allow read: if request.auth.uid in get(/databases/$(database)/documents/chats/$(chatId)).data.participants;
        allow create: if request.auth != null;
      }
    }
  }
}
```

### Cloudinary Upload Preset
- Unsigned uploads met preset
- Folder structure: `home-base/profiles/` en `home-base/families/`
- Image transformations voor optimale performance

## 🐛 Known Issues & Future Improvements

### Potentiele Verbeteringen
1. **Legacy Chat Cleanup:** Een one-time migration voor oude chats met unsorted participant arrays
2. **Push Notifications:** Firebase Cloud Messaging voor nieuwe berichten
3. **Offline Support:** Firestore offline persistence
4. **Image Compression:** Client-side compression voor snellere uploads
5. **Search Functie:** Zoeken in chats en contacts
6. **Group Chats:** Uitbreiden naar groepsgesprekken

### Performance Optimizations
- Lazy loading van chat berichten (pagination)
- Image caching strategy
- Optimistic UI updates voor snellere UX

## 📱 Platform Support

- ✅ **Web:** Volledig functioneel (port 5000)
- ⚠️ **iOS:** Niet getest (verwacht werkend)
- ⚠️ **Android:** Niet getest (verwacht werkend)

## 🎯 Business Rules

1. **Maximum 2 families per gebruiker**
2. **Beheerder rechten:**
   - Alleen creator is Beheerder
   - Kan members verwijderen
   - Kan familie verwijderen (future)
3. **Member rechten:**
   - Kan chatten met andere members
   - Kan familie verlaten
   - Kan niet andere members verwijderen

## 📄 License & Credits

Gebouwd voor persoonlijk gebruik.

**Dependencies:**
- expo ~52.0.24
- react-native 0.76.5  
- firebase ^11.0.2
- @react-navigation/* ^7.0.11
- expo-image-picker ~16.0.4
- expo-linear-gradient ~14.0.1

## 🎓 Development Notes

### Laatst bijgewerkt: 2 November 2025

**Recente changes:**
- ScrollView toegevoegd aan alle auth/setup schermen voor betere mobiele UX
- Web compatibility gefixt voor Cloudinary uploads (blob conversie)
- Duplicate chat preventie geïmplementeerd
- TypeScript types verbeterd (Date | Timestamp unions)
- dateHelpers utility toegevoegd voor timestamp conversies

**Workflow:**
- Naam: "Home Base App"
- Command: `cd home-base && npm run web`
- Port: 5000 (webview)
- Status: ✅ Running

**Firebase Integration:**
- Integration gebruikt: firebase_barebones_javascript==1.0.0
- Services: Authentication + Firestore

**Next Steps:**
- Test op fysieke iOS/Android devices
- Implementeer push notifications
- Voeg group chats toe
- Build production versie voor deployment
