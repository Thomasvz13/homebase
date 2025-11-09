import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, FlatList } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Family } from '../types';
import { COLORS } from '../utils/colors';

export const HomeScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [families, setFamilies] = useState<Family[]>([]);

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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.displayName}!</Text>
        <TouchableOpacity>
          <Image source={{ uri: user?.photoURL }} style={styles.profileImage} />
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Your Families</Text>

      <FlatList
        data={families}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.familyCard}>
            <Image source={{ uri: item.photoURL }} style={styles.familyImage} />
            <View style={styles.familyInfo}>
              <Text style={styles.familyName}>{item.name}</Text>
              <Text style={styles.familyMembers}>{item.members.length} members</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No families yet</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => navigation.navigate('FamilyChoice')}
            >
              <Text style={styles.addButtonText}>+ Add Family</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  profileImage: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  familyCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  familyImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 16,
  },
  familyInfo: {
    justifyContent: 'center',
  },
  familyName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  familyMembers: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
