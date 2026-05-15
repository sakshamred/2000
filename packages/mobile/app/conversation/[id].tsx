import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../hooks/useAuth';
import { useConversation, DecryptedMessage } from '../../hooks/useConversation';
import { MessageBubble } from '../../components/MessageBubble';
import { InputBar } from '../../components/InputBar';
import { EncryptionBadge } from '../../components/EncryptionBadge';
import { EncryptionDisclaimer } from '../../components/EncryptionDisclaimer';
import { getFlag, setFlag } from '../../lib/storage';
import { C, F, S } from '../../lib/theme';

function formatGroupTimestamp(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }) + ' at ' + date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function formatBubbleTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export default function ConversationScreen() {
  const { id, username, publicKey } = useLocalSearchParams<{
    id: string;
    username: string;
    publicKey: string;
  }>();
  const { user } = useAuth();
  const { messages, loading, sendMessage } = useConversation(
    id!,
    publicKey!,
    user?.id ?? ''
  );
  const flatListRef = useRef<FlatList>(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkDisclaimer = async () => {
      const seen = await getFlag('encryption_disclaimer_seen');
      if (!seen) setShowDisclaimer(true);
    };
    checkDisclaimer();
  }, []);

  const handleDismissDisclaimer = async () => {
    await setFlag('encryption_disclaimer_seen', true);
    setShowDisclaimer(false);
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  // Group messages for bubble styling
  const processedMessages = messages.map((msg, i, arr) => {
    const prev = i > 0 ? arr[i - 1] : null;
    const next = i < arr.length - 1 ? arr[i + 1] : null;
    const isFirst = !prev || prev.isSent !== msg.isSent;
    const isLast = !next || next.isSent !== msg.isSent;

    // Show date separator if first message or different day
    let showDateSep = false;
    if (!prev) {
      showDateSep = true;
    } else {
      const prevDate = new Date(prev.createdAt).toDateString();
      const currDate = new Date(msg.createdAt).toDateString();
      if (prevDate !== currDate) showDateSep = true;
    }

    return { ...msg, isFirst, isLast, showDateSep };
  });

  const renderItem = ({ item }: { item: typeof processedMessages[0] }) => (
    <View>
      {item.showDateSep && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 20,
            paddingHorizontal: S.ph,
          }}
        >
          <View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
          <Text
            style={{
              fontFamily: F.mono,
              fontSize: 10,
              color: '#333333',
              marginHorizontal: 12,
            }}
          >
            {formatGroupTimestamp(item.createdAt)}
          </Text>
          <View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
        </View>
      )}
      <View style={{ paddingHorizontal: S.ph }}>
        <MessageBubble
          text={item.text}
          isSent={item.isSent}
          isFirst={item.isFirst}
          isLast={item.isLast}
          timestamp={item.isLast ? formatBubbleTime(item.createdAt) : undefined}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
      {showDisclaimer && <EncryptionDisclaimer onDismiss={handleDismissDisclaimer} />}

      {/* Header */}
      <View
        style={{
          borderBottomWidth: 1,
          borderBottomColor: C.line,
          paddingBottom: 12,
          paddingHorizontal: S.ph,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Pressable onPress={() => router.back()}>
            <Text style={{ fontFamily: F.mono, fontSize: 18, color: C.text.primary }}>
              ←
            </Text>
          </Pressable>
          <View style={{ alignItems: 'center' }}>
            <Text
              style={{
                fontFamily: F.monoBold,
                fontSize: 15,
                color: C.text.primary,
              }}
            >
              {username}
            </Text>
            <EncryptionBadge />
          </View>
          <Text style={{ fontFamily: F.mono, fontSize: 18, color: C.text.secondary }}>
            ⋯
          </Text>
        </View>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator color={C.text.primary} />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={processedMessages}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingVertical: 12 }}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: false })
            }
            ListEmptyComponent={
              <View style={{ alignItems: 'center', marginTop: 80 }}>
                <Text
                  style={{
                    fontFamily: F.mono,
                    fontSize: 13,
                    color: C.text.secondary,
                    textAlign: 'center',
                    lineHeight: 20,
                  }}
                >
                  no messages yet.{'\n'}say something.
                </Text>
              </View>
            }
          />
        )}
        <InputBar onSend={sendMessage} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
