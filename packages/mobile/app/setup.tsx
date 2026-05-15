import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../hooks/useAuth';
import { generateKeyPair } from '../lib/crypto';
import { supabase } from '../lib/supabase';
import { C, F } from '../lib/theme';

export default function SetupScreen() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  const handleContinue = async () => {
    if (!username.trim() || !user) return;

    setLoading(true);
    try {
      // Check if username is taken
      const { data: existing } = await supabase
        .from('users')
        .select('id')
        .eq('username', username.trim().toLowerCase())
        .single();

      if (existing) {
        Alert.alert('taken', 'that username is already in use.');
        setLoading(false);
        return;
      }

      // Generate keypair
      const publicKey = await generateKeyPair();

      // Store user in Supabase
      const { error } = await supabase.from('users').upsert({
        id: user.id,
        username: username.trim().toLowerCase(),
        public_key: publicKey,
      });

      if (error) {
        Alert.alert('error', error.message);
        setLoading(false);
        return;
      }

      setDone(true);
      setTimeout(() => {
        router.replace('/home');
      }, 2000);
    } catch (e: any) {
      Alert.alert('error', e.message || 'something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            paddingHorizontal: 40,
          }}
        >
          <Text
            style={{
              fontFamily: F.serif,
              fontSize: 48,
              color: C.text.primary,
              marginBottom: 48,
            }}
          >
            2000
          </Text>

          <Text
            style={{
              fontFamily: F.mono,
              fontSize: 13,
              color: C.text.secondary,
              marginBottom: 24,
              lineHeight: 20,
            }}
          >
            choose a username.{'\n'}this is how people find you.
          </Text>

          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder="username"
            placeholderTextColor={C.text.ghost}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading && !done}
            style={{
              fontFamily: F.mono,
              fontSize: 16,
              color: C.text.primary,
              borderBottomWidth: 1,
              borderBottomColor: C.line,
              paddingVertical: 12,
              marginBottom: 32,
            }}
          />

          <Pressable
            onPress={handleContinue}
            disabled={loading || !username.trim() || done}
            style={{
              borderWidth: 1,
              borderColor: username.trim() && !done ? C.text.primary : C.line,
              paddingVertical: 14,
              alignItems: 'center',
              opacity: loading ? 0.5 : 1,
            }}
          >
            <Text
              style={{
                fontFamily: F.mono,
                fontSize: 14,
                color: username.trim() ? C.text.primary : C.text.secondary,
                textTransform: 'uppercase',
                letterSpacing: 2,
              }}
            >
              {loading ? 'generating keys...' : done ? 'done' : 'continue'}
            </Text>
          </Pressable>

          {done && (
            <View style={{ marginTop: 32 }}>
              <Text
                style={{
                  fontFamily: F.mono,
                  fontSize: 11,
                  color: '#333333',
                  textAlign: 'center',
                  lineHeight: 18,
                }}
              >
                your messages are end-to-end encrypted.{'\n'}your keys live only
                on this device.
              </Text>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
