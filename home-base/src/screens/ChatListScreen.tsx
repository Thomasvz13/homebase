import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Chat } from '../types';
import { COLORS } from '../utils/colors';
import { formatTime } from '../utils/dateHelpers';

export const ChatListScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatPartners, setChatPartners] = useState<{ [key: string]: any }>({});

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.id)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const chatsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Chat[];

      setChats(chatsData);

      const partners: { [key: string]: any } = {};
      for (const chat of chatsData) {
        const partnerId = chat.participants.find(id => id !== user.id);
        if (partnerId && !partners[partnerId]) {
          const userDoc = await getDoc(doc(db, 'users', partnerId));
          if (userDoc.exists()) {
            partners[partnerId] = userDoc.data();
          }
        }
      }
      setChatPartners(partners);
    });

    return unsubscribe;
  }, [user]);

  const renderChat = ({ item }: { item: Chat }) => {
    const partnerId = item.participants.find(id => id !== user?.id);
    const partner = partnerId ? chatPartners[partnerId] : null;

    if (!partner) return null;

    return (
      <TouchableOpacity
        style={styles.chatCard}
        onPress={() => navigation.navigate('ChatDetail', { chatId: item.id, partner })}
      >
        <Image source={{ uri: partner.photoURL }} style={styles.avatar} />
        <View style={styles.chatInfo}>
          <Text style={styles.partnerName}>{partner.displayName}</Text>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.lastMessage || 'Start een gesprek...'}
          </Text>
        </View>
        {item.lastMessageTime && (
          <Text style={styles.time}>
            {formatTime(item.lastMessageTime)}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Chats</Text>
      </View>

      <FlatList
        data={chats}
        keyExtractor={(item) => item.id}
        renderItem={renderChat}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nog geen chats</Text>
            <Text style={styles.emptySubtext}>
              Ga naar Contacts om een gesprek te starten
            </Text>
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
  },
  header: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 8,
    borderRadius: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  chatInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  lastMessage: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  time: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
  },
});
