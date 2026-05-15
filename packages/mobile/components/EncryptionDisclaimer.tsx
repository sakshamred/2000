import { View, Text, Pressable } from 'react-native';
import { C, F, S } from '../lib/theme';

interface Props {
  onDismiss: () => void;
}

export function EncryptionDisclaimer({ onDismiss }: Props) {
  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: C.bg,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        zIndex: 100,
      }}
    >
      <Text
        style={{
          fontFamily: F.serif,
          fontSize: 32,
          color: C.text.primary,
          marginBottom: 32,
        }}
      >
        2000
      </Text>

      <Text
        style={{
          fontFamily: F.mono,
          fontSize: 13,
          color: C.text.secondary,
          textAlign: 'center',
          lineHeight: 20,
          marginBottom: 12,
        }}
      >
        this conversation is end-to-end encrypted.
      </Text>

      <Text
        style={{
          fontFamily: F.mono,
          fontSize: 13,
          color: C.text.secondary,
          textAlign: 'center',
          lineHeight: 20,
          marginBottom: 12,
        }}
      >
        messages are encrypted on your device before{'\n'}being sent. only you and
        the person you're{'\n'}messaging can read them. not us. not anyone.
      </Text>

      <Text
        style={{
          fontFamily: F.mono,
          fontSize: 13,
          color: C.text.secondary,
          textAlign: 'center',
          lineHeight: 20,
          marginBottom: 40,
        }}
      >
        your encryption keys are stored only on this{'\n'}device. if you delete
        the app, they're gone.
      </Text>

      <Pressable
        onPress={onDismiss}
        style={{
          borderWidth: 1,
          borderColor: C.text.primary,
          paddingHorizontal: 28,
          paddingVertical: 12,
        }}
      >
        <Text
          style={{
            fontFamily: F.mono,
            fontSize: 14,
            color: C.text.primary,
            textTransform: 'uppercase',
            letterSpacing: 2,
          }}
        >
          understood
        </Text>
      </Pressable>
    </View>
  );
}
