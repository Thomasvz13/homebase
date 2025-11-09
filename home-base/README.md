# Home Base - Familie App

Een React Native app gebouwd met Expo voor iOS, Android en web waarmee families kunnen communiceren en verbonden blijven.

## ✨ Features

- 🔐 **Authenticatie** - Email/wachtwoord login en registratie met Firebase
- 👤 **Profiel Setup** - Naam en profielfoto instellen met Cloudinary upload
- 👨‍👩‍👧‍👦 **Familie Beheer** - Maak families aan of join via uitnodigingscode (max 2 families per gebruiker)
- 👥 **Contacts** - Bekijk alle familieleden met hun rollen (Beheerder/Member)
- 💬 **Chat** - 1-op-1 real-time chats tussen familieleden via Firebase Firestore
- ⚙️ **Settings** - Profiel bewerken, families beheren, wachtwoord reset

## 🚀 Aan de slag

### Prerequisites

- Node.js v20+
- Firebase project met Authentication en Firestore enabled
- Cloudinary account voor image uploads

### Installatie

1. Clone de repository
```bash
git clone <your-repo>
cd home-base
```

2. Installeer dependencies
```bash
npm install
```

3. Configureer environment variables

Kopieer `.env.example` naar `.env` en vul je Firebase en Cloudinary credentials in:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_key_here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain_here
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket_here
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id

EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_preset
```

4. Start de app

Voor web:
```bash
npm run web
```

Voor iOS (macOS only):
```bash
npm run ios
```

Voor Android:
```bash
npm run android
```

## 🏗️ Firebase Setup

### Firestore Database Structuur

```
users/
  {userId}/
    - id: string
    - email: string
    - displayName: string
    - photoURL: string
    - createdAt: Date
    - familyIds: string[]

families/
  {familyId}/
    - id: string
    - name: string
    - photoURL: string
    - createdBy: string
    - createdAt: Date
    - inviteCode: string
    - members: FamilyMember[]

chats/
  {chatId}/
    - participants: string[]
    - lastMessage: string
    - lastMessageTime: Date
    - createdAt: Date
    
    messages/
      {messageId}/
        - chatId: string
        - senderId: string
        - text: string
        - createdAt: Date
        - read: boolean
```

### Firestore Rules (aanbevolen)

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

## 🎨 Thema

De app gebruikt een warm oranje kleurenpalet:

- **Primary**: `#F0714E`
- **Gradients**: `#FF8A65`, `#F48FB1`, `#CE93D8`

## 📱 Schermen

1. **Auth Flow**
   - Login (Hello scherm)
   - Create Account
   - Setup Profile (naam + foto)

2. **Familie Flow**
   - Family Choice (Create of Join)
   - Create Family
   - Join Family (via invite code)

3. **Main App**
   - Home (familie overzicht)
   - Search (placeholder)
   - Chats (chat lijst)
   - Contacts (familieleden)
   - Settings (profiel + familie beheer)

## 🛠️ Tech Stack

- **Framework**: Expo / React Native
- **Language**: TypeScript
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **Image Upload**: Cloudinary
- **Navigation**: React Navigation (Bottom Tabs + Stack)
- **UI**: React Native + Expo Linear Gradient

## 📝 Rollen

### Beheerder
- Aangem aakt de familie
- Kan members verwijderen
- Heeft volledige controle over familie

### Member
- Joined via invite code
- Kan chatten met andere familieleden
- Kan familie verlaten

## 🔒 Beveiliging

- Wachtwoorden worden veilig opgeslagen via Firebase Authentication
- Gebruikers blijven ingelogd op hun apparaat
- Foto's worden geüpload naar Cloudinary met secure upload presets
- Firestore security rules beschermen gebruikersdata

## 📄 License

Dit project is gebouwd voor persoonlijk gebruik.

## 🤝 Contact

Voor vragen of ondersteuning, neem contact op via de app settings.
