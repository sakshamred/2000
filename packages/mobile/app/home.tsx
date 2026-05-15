import { View, Text, ScrollView, FlatList, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { useHome } from '../hooks/useHome';
import { PinnedContact } from '../components/PinnedContact';
import { ConversationRow } from '../components/ConversationRow';
import { C, F, S } from '../lib/theme';

function formatTimestamp(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function HomeScreen() {
  const { user } = useAuth();
  const { conversations, loading, refresh } = useHome(user?.id);
  const router = useRouter();

  const handleOpenConversation = (convo: typeof conversations[0]) => {
    router.push({
      pathname: '/conversation/[id]',
      params: {
        id: convo.id,
        username: convo.otherUsername,
        publicKey: convo.otherPublicKey,
      },
    });
  };

  const pinnedConvos = conversations.slice(0, 5);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: S.ph,
          paddingTop: 12,
          paddingBottom: 16,
        }}
      >
        <Text style={{ fontFamily: F.serif, fontSize: 28, color: C.text.primary }}>
          2000
        </Text>
        <Pressable onPress={() => router.push('/new')}>
          <Text style={{ fontFamily: F.mono, fontSize: 22, color: C.text.primary }}>
            ✏
          </Text>
        </Pressable>
      </View>

      {/* Pinned contacts */}
      {pinnedConvos.length > 0 && (
        <View style={{ paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: C.line }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: S.ph }}
          >
            {pinnedConvos.map((convo) => (
              <PinnedContact
                key={convo.id}
                username={convo.otherUsername}
                onPress={() => handleOpenConversation(convo)}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Conversation list */}
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={C.text.primary} />
        }
        renderItem={({ item }) => (
          <ConversationRow
            username={item.otherUsername}
            lastMessage={item.lastMessage || 'no messages yet'}
            timestamp={formatTimestamp(item.lastMessageAt)}
            unread={item.unread}
            onPress={() => handleOpenConversation(item)}
          />
        )}
        ListEmptyComponent={
          !loading ? (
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
                no conversations yet.{'\n'}tap ✏ to start one.
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}
