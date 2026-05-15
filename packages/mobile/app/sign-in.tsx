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
import { C, F, S } from '../lib/theme';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sending, setSending] = useState(false);
  const { signInWithMagicLink, verifyOtp } = useAuth();
  const router = useRouter();

  const handleSendOtp = async () => {
    if (!email.trim()) return;
    setSending(true);
    const { error } = await signInWithMagicLink(email.trim().toLowerCase());
    setSending(false);
    if (error) {
      Alert.alert('error', error.message);
    } else {
      setOtpSent(true);
    }
  };

  const handleVerify = async () => {
    if (!otpCode.trim()) return;
    setSending(true);
    const { error } = await verifyOtp(email.trim().toLowerCase(), otpCode.trim());
    setSending(false);
    if (error) {
      Alert.alert('error', error.message);
    }
    // Auth state change will trigger redirect in index.tsx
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

          {!otpSent ? (
            <>
              <Text
                style={{
                  fontFamily: F.mono,
                  fontSize: 13,
                  color: C.text.secondary,
                  marginBottom: 24,
                  lineHeight: 20,
                }}
              >
                enter your email.{'\n'}we'll send you a code.
              </Text>

              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="email"
                placeholderTextColor={C.text.ghost}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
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
                onPress={handleSendOtp}
                disabled={sending || !email.trim()}
                style={{
                  borderWidth: 1,
                  borderColor: email.trim() ? C.text.primary : C.line,
                  paddingVertical: 14,
                  alignItems: 'center',
                  opacity: sending ? 0.5 : 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: F.mono,
                    fontSize: 14,
                    color: email.trim() ? C.text.primary : C.text.secondary,
                    textTransform: 'uppercase',
                    letterSpacing: 2,
                  }}
                >
                  {sending ? 'sending...' : 'continue'}
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text
                style={{
                  fontFamily: F.mono,
                  fontSize: 13,
                  color: C.text.secondary,
                  marginBottom: 24,
                  lineHeight: 20,
                }}
              >
                code sent to {email}.{'\n'}check your inbox.
              </Text>

              <TextInput
                value={otpCode}
                onChangeText={setOtpCode}
                placeholder="000000"
                placeholderTextColor={C.text.ghost}
                keyboardType="number-pad"
                autoFocus
                style={{
                  fontFamily: F.mono,
                  fontSize: 24,
                  color: C.text.primary,
                  borderBottomWidth: 1,
                  borderBottomColor: C.line,
                  paddingVertical: 12,
                  marginBottom: 32,
                  letterSpacing: 8,
                  textAlign: 'center',
                }}
              />

              <Pressable
                onPress={handleVerify}
                disabled={sending || !otpCode.trim()}
                style={{
                  borderWidth: 1,
                  borderColor: otpCode.trim() ? C.text.primary : C.line,
                  paddingVertical: 14,
                  alignItems: 'center',
                  opacity: sending ? 0.5 : 1,
                }}
              >
                <Text
                  style={{
                    fontFamily: F.mono,
                    fontSize: 14,
                    color: otpCode.trim() ? C.text.primary : C.text.secondary,
                    textTransform: 'uppercase',
                    letterSpacing: 2,
                  }}
                >
                  {sending ? 'verifying...' : 'verify'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setOtpSent(false);
                  setOtpCode('');
                }}
                style={{ marginTop: 20, alignItems: 'center' }}
              >
                <Text
                  style={{
                    fontFamily: F.mono,
                    fontSize: 12,
                    color: C.text.secondary,
                  }}
                >
                  use a different email
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
