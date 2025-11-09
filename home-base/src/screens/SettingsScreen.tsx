import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { uploadToCloudinary } from '../services/cloudinary';
import { Family } from '../types';
import { COLORS } from '../utils/colors';

export const SettingsScreen = ({ navigation }: any) => {
  const { user, updateUserProfile, resetPassword, signOut } = useAuth();
  const [families, setFamilies] = useState<Family[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [photoUri, setPhotoUri] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFamilies();
  }, [user]);

  const loadFamilies = async () => {
    if (!user?.familyIds.length) return;

    const loadedFamilies: Family[] = [];
    for (const familyId of user.familyIds) {
      const familyDoc = await getDoc(doc(db, 'families', familyId));
      if (familyDoc.exists()) {
        loadedFamilies.push(familyDoc.data() as Family);
      }
    }
    setFamilies(loadedFamilies);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissie vereist', 'We hebben toegang tot je foto\'s nodig');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const saveProfile = async () => {
    try {
      setLoading(true);
      const updates: any = { displayName };

      if (photoUri) {
        const photoURL = await uploadToCloudinary(photoUri, 'profile');
        updates.photoURL = photoURL;
      }

      await updateUserProfile(updates);
      setEditMode(false);
      setPhotoUri('');
      Alert.alert('Success', 'Profiel bijgewerkt');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!user?.email) return;

    Alert.alert(
      'Reset Wachtwoord',
      'Wil je een wachtwoord reset email ontvangen?',
      [
        { text: 'Annuleren', style: 'cancel' },
        {
          text: 'Verstuur',
          onPress: async () => {
            try {
              await resetPassword(user.email);
              Alert.alert('Success', 'Reset email verstuurd');
            } catch (error: any) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Uitloggen',
      'Weet je zeker dat je wilt uitloggen?',
      [
        { text: 'Annuleren', style: 'cancel' },
        {
          text: 'Uitloggen',
          style: 'destructive',
          onPress: () => signOut(),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile</Text>
        <View style={styles.profileCard}>
          <TouchableOpacity onPress={editMode ? pickImage : undefined}>
            <Image
              source={{ uri: photoUri || user?.photoURL }}
              style={styles.profileImage}
            />
          </TouchableOpacity>

          {editMode ? (
            <View style={styles.editContainer}>
              <TextInput
                style={styles.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Display Name"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
          ) : (
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.displayName}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
            </View>
          )}

          {editMode ? (
            <View style={styles.editButtons}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={saveProfile}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.saveButtonText}>Opslaan</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setEditMode(false);
                  setDisplayName(user?.displayName || '');
                  setPhotoUri('');
                }}
              >
                <Text style={styles.cancelButtonText}>Annuleren</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => setEditMode(true)}
            >
              <Text style={styles.editButtonText}>Bewerk Profiel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Families ({families.length}/2)</Text>
        {families.map((family) => (
          <View key={family.id} style={styles.familyCard}>
            <Image source={{ uri: family.photoURL }} style={styles.familyImage} />
            <View style={styles.familyInfo}>
              <Text style={styles.familyName}>{family.name}</Text>
              <Text style={styles.inviteCode}>Code: {family.inviteCode}</Text>
            </View>
          </View>
        ))}
        {families.length < 2 && (
          <TouchableOpacity
            style={styles.addFamilyButton}
            onPress={() => navigation.navigate('FamilyChoice')}
          >
            <Text style={styles.addFamilyButtonText}>+ Familie Toevoegen</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <TouchableOpacity style={styles.menuItem} onPress={handleResetPassword}>
          <Text style={styles.menuItemText}>Reset Wachtwoord</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={handleSignOut}>
          <Text style={[styles.menuItemText, styles.dangerText]}>Uitloggen</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  editContainer: {
    width: '100%',
    marginBottom: 16,
  },
  input: {
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 1,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.backgroundLight,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 1,
  },
  cancelButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  editButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  editButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  familyCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  familyImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
    marginRight: 12,
  },
  familyInfo: {
    justifyContent: 'center',
  },
  familyName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  inviteCode: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  addFamilyButton: {
    backgroundColor: COLORS.primary + '20',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  addFamilyButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  menuItem: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  menuItemText: {
    fontSize: 16,
    color: COLORS.text,
  },
  dangerText: {
    color: COLORS.error,
  },
});
