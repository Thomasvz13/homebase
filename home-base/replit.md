# Home Base - Familie App

## Overview
Home Base is een Expo React Native app voor iOS, Android en web. De app stelt gebruikers in staat om families aan te maken, leden uit te nodigen en met elkaar te chatten.

## Project Structure
- `src/screens/` - Alle app schermen
- `src/navigation/` - Navigatie configuratie
- `src/services/` - Firebase en Cloudinary services
- `src/context/` - React Context voor auth
- `src/components/` - Herbruikbare components
- `src/types/` - TypeScript type definities
- `src/utils/` - Utility functies en constanten

## Key Features
1. **Authenticatie**: Firebase Authentication met email/wachtwoord
2. **Profiel Setup**: Gebruikers kunnen naam en foto instellen (Cloudinary)
3. **Familie Beheer**: Maak families aan of join via uitnodigingscode (max 2 families)
4. **Contacts**: Bekijk alle familieleden met rollen (Beheerder/Member)
5. **Chat**: 1-op-1 chats tussen familieleden via Firebase Firestore
6. **Settings**: Profiel bewerken, families beheren, wachtwoord reset

## Tech Stack
- Expo / React Native
- TypeScript
- Firebase (Auth + Firestore + Storage)
- Cloudinary (Image uploads)
- React Navigation (Bottom Tabs + Stack)

## Configuration
Vereiste environment variables (zie .env.example):
- Firebase: API Key, Auth Domain, Project ID, Storage Bucket, Sender ID, App ID
- Cloudinary: Cloud Name, Upload Preset

## Firestore Database Structure
```
users/
  {userId}/
    - id, email, displayName, photoURL, familyIds[]

families/
  {familyId}/
    - id, name, photoURL, createdBy, inviteCode, members[]
    
chats/
  {chatId}/
    - participants[], lastMessage, lastMessageTime
    messages/
      {messageId}/
        - senderId, text, createdAt, read
```

## Color Theme
Primary: #F0714E (oranje)
Gradient colors: #FF8A65, #F48FB1, #CE93D8

## Recent Changes
- Initial project setup
- Authentication flow implemented
- Family management system
- Chat functionality with Firestore
- Bottom tab navigation
