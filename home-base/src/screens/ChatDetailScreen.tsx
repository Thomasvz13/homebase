import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot,
  doc,
  setDoc,
  serverTimestamp,
  updateDoc,
  where,
  getDocs,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Message } from '../types';
import { COLORS } from '../utils/colors';

export const ChatDetailScreen = ({ route, navigation }: any) => {
  const { chatId, partner, recipientId } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [activeChatId, setActiveChatId] = useState(chatId);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    navigation.setOptions({ title: partner?.displayName || 'Chat' });
    
    if (chatId) {
      setActiveChatId(chatId);
    } else if (recipientId && user) {
      createOrGetChat();
    }
  }, [chatId, recipientId, user]);

  useEffect(() => {
    if (!activeChatId) return;

    const q = query(
      collection(db, 'chats', activeChatId, 'messages'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as Message[];

      setMessages(messagesData);
    });

    return unsubscribe;
  }, [activeChatId]);

  const createOrGetChat = async () => {
    if (!user || !recipientId) return;

    const participants = [user.id, recipientId].sort();

    const q = query(
      collection(db, 'chats'),
      where('participants', '==', participants)
    );

    const existingChats = await getDocs(q);

    if (!existingChats.empty) {
      setActiveChatId(existingChats.docs[0].id);
      return;
    }

    const chatRef = doc(collection(db, 'chats'));
    const newChat = {
      participants,
      createdAt: serverTimestamp(),
    };

    await setDoc(chatRef, newChat);
    setActiveChatId(chatRef.id);
  };

  const sendMessage = async () => {
    if (!text.trim() || !activeChatId || !user) return;

    const messageData = {
      chatId: activeChatId,
      senderId: user.id,
      text: text.trim(),
      createdAt: serverTimestamp(),
      read: false,
    };

    await addDoc(collection(db, 'chats', activeChatId, 'messages'), messageData);
    
    await updateDoc(doc(db, 'chats', activeChatId), {
      lastMessage: text.trim(),
      lastMessageTime: serverTimestamp(),
    });

    setText('');
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMyMessage = item.senderId === user?.id;

    return (
      <View style={[styles.messageContainer, isMyMessage && styles.myMessageContainer]}>
        {!isMyMessage && (
          <Image source={{ uri: partner?.photoURL }} style={styles.messageAvatar} />
        )}
        <View style={[styles.messageBubble, isMyMessage && styles.myMessageBubble]}>
          <Text style={[styles.messageText, isMyMessage && styles.myMessageText]}>
            {item.text}
          </Text>
          <Text style={[styles.messageTime, isMyMessage && styles.myMessageTime]}>
            {item.createdAt?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        inverted
        contentContainerStyle={styles.messageList}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Type een bericht..."
          placeholderTextColor={COLORS.textLight}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, !text.trim() && styles.sendButtonDisabled]}
          onPress={sendMessage}
          disabled={!text.trim()}
        >
          <Text style={styles.sendButtonText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  messageList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '70%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderBottomLeftRadius: 4,
  },
  myMessageBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
    borderBottomLeftRadius: 16,
  },
  messageText: {
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 4,
  },
  myMessageText: {
    color: COLORS.white,
  },
  messageTime: {
    fontSize: 11,
    color: COLORS.textLight,
  },
  myMessageTime: {
    color: COLORS.white + 'CC',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.backgroundLight,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    marginRight: 12,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.textLight,
  },
  sendButtonText: {
    fontSize: 20,
    color: COLORS.white,
  },
});
