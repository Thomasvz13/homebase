import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity, Alert } from 'react-native';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Family, FamilyMember } from '../types';
import { COLORS } from '../utils/colors';

export const ContactsScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [currentFamily, setCurrentFamily] = useState<Family | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    loadCurrentFamily();
  }, [user]);

  const loadCurrentFamily = async () => {
    if (!user?.familyIds.length) return;
    
    const familyId = user.familyIds[0];
    const familyDoc = await getDoc(doc(db, 'families', familyId));
    if (familyDoc.exists()) {
      const family = familyDoc.data() as Family;
      setCurrentFamily(family);
      setIsAdmin(family.members.find(m => m.userId === user.id)?.role === 'Beheerder');
    }
  };

  const removeMember = async (member: FamilyMember) => {
    if (!currentFamily || !isAdmin) return;

    Alert.alert(
      'Verwijder lid',
      `Weet je zeker dat je ${member.displayName} wilt verwijderen?`,
      [
        { text: 'Annuleren', style: 'cancel' },
        {
          text: 'Verwijderen',
          style: 'destructive',
          onPress: async () => {
            const updatedMembers = currentFamily.members.filter(m => m.userId !== member.userId);
            await updateDoc(doc(db, 'families', currentFamily.id), {
              members: updatedMembers,
            });
            
            const memberDoc = await getDoc(doc(db, 'users', member.userId));
            if (memberDoc.exists()) {
              const memberData = memberDoc.data();
              const updatedFamilyIds = memberData.familyIds.filter((id: string) => id !== currentFamily.id);
              await updateDoc(doc(db, 'users', member.userId), {
                familyIds: updatedFamilyIds,
              });
            }

            loadCurrentFamily();
          },
        },
      ]
    );
  };

  const startChat = (member: FamilyMember) => {
    if (member.userId === user?.id) return;
    navigation.navigate('Chat', { recipientId: member.userId });
  };

  const renderMember = ({ item }: { item: FamilyMember }) => (
    <TouchableOpacity
      style={styles.memberCard}
      onPress={() => startChat(item)}
      onLongPress={() => isAdmin && item.role !== 'Beheerder' && removeMember(item)}
    >
      <Image source={{ uri: item.photoURL }} style={styles.memberImage} />
      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>{item.displayName}</Text>
        <Text style={styles.memberEmail}>{item.email}</Text>
      </View>
      <View style={[styles.roleBadge, item.role === 'Beheerder' && styles.adminBadge]}>
        <Text style={styles.roleText}>{item.role}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Family Contacts</Text>
        {currentFamily && (
          <Text style={styles.familyName}>{currentFamily.name}</Text>
        )}
      </View>

      <FlatList
        data={currentFamily?.members || []}
        keyExtractor={(item) => item.userId}
        renderItem={renderMember}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No family members</Text>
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
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  familyName: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  memberImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 16,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  memberEmail: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  roleBadge: {
    backgroundColor: COLORS.backgroundLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  adminBadge: {
    backgroundColor: COLORS.primary + '20',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
  },
});
