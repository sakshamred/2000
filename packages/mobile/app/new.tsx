import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { C, F, S } from '../lib/theme';

interface UserResult {
  id: string;
  username: string;
  created_at: string;
}

export default function NewConversationScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      setSearching(true);
      const { data, error } = await supabase
        .from('users')
        .select('id, username, created_at')
        .ilike('username', `%${query.trim().toLowerCase()}%`)
        .neq('id', user?.id ?? '')
        .limit(20);

      if (!error && data) {
        setResults(data);
      }
      setSearching(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, user?.id]);

  const handleSelectUser = async (selectedUser: UserResult) => {
    if (!user || creating) return;
    setCreating(true);

    try {
      // Check if conversation already exists
      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .or(
          `and(participant_a.eq.${user.id},participant_b.eq.${selectedUser.id}),and(participant_a.eq.${selectedUser.id},participant_b.eq.${user.id})`
        )
        .single();

      let conversationId: string;

      if (existing) {
        conversationId = existing.id;
      } else {
        const { data: newConvo, error } = await supabase
          .from('conversations')
          .insert({
            participant_a: user.id,
            participant_b: selectedUser.id,
          })
          .select()
          .single();

        if (error || !newConvo) {
          Alert.alert('error', error?.message || 'could not create conversation');
          setCreating(false);
          return;
        }
        conversationId = newConvo.id;
      }

      // Get the other user's public key
      const { data: otherUser } = await supabase
        .from('users')
        .select('public_key')
        .eq('id', selectedUser.id)
        .single();

      router.replace({
        pathname: '/conversation/[id]',
        params: {
          id: conversationId,
          username: selectedUser.username,
          publicKey: otherUser?.public_key ?? '',
        },
      });
    } catch (e: any) {
      Alert.alert('error', e.message || 'something went wrong');
    } finally {
      setCreating(false);
    }
  };

  const formatJoinDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={{ paddingHorizontal: S.ph, paddingTop: 12 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 24,
            }}
          >
            <Pressable onPress={() => router.back()}>
              <Text style={{ fontFamily: F.mono, fontSize: 18, color: C.text.primary }}>
                ←
              </Text>
            </Pressable>
            <Text style={{ fontFamily: F.monoBold, fontSize: 15, color: C.text.primary }}>
              new message
            </Text>
            <View style={{ width: 18 }} />
          </View>

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="search by username..."
            placeholderTextColor={C.text.ghost}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            style={{
              fontFamily: F.mono,
              fontSize: 16,
              color: C.text.primary,
              borderBottomWidth: 1,
              borderBottomColor: C.line,
              paddingVertical: 12,
            }}
          />
        </View>

        {/* Search results */}
        {searching && (
          <ActivityIndicator color={C.text.primary} style={{ marginTop: 24 }} />
        )}

        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 8 }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleSelectUser(item)}
              disabled={creating}
              style={{
                paddingHorizontal: S.ph,
                paddingVertical: 14,
                opacity: creating ? 0.5 : 1,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    borderWidth: 1,
                    borderColor: C.line,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: C.surface,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: F.serif,
                      fontSize: 14,
                      color: C.text.primary,
                    }}
                  >
                    {item.username.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View>
                  <Text
                    style={{
                      fontFamily: F.mono,
                      fontSize: 15,
                      color: C.text.primary,
                      marginBottom: 2,
                    }}
                  >
                    {item.username}
                  </Text>
                  <Text
                    style={{
                      fontFamily: F.mono,
                      fontSize: 11,
                      color: C.text.secondary,
                    }}
                  >
                    joined {formatJoinDate(item.created_at)}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  height: 1,
                  backgroundColor: C.line,
                  marginLeft: 54,
                  marginTop: 14,
                }}
              />
            </Pressable>
          )}
          ListEmptyComponent={
            query.trim() && !searching ? (
              <View style={{ alignItems: 'center', marginTop: 40 }}>
                <Text
                  style={{
                    fontFamily: F.mono,
                    fontSize: 13,
                    color: C.text.secondary,
                  }}
                >
                  no users found.
                </Text>
              </View>
            ) : null
          }
        />

        {creating && (
          <View
            style={{
              position: 'absolute',
              bottom: 40,
              left: 0,
              right: 0,
              alignItems: 'center',
            }}
          >
            <ActivityIndicator color={C.text.primary} />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
