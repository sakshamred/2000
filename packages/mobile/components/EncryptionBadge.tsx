import { Text } from 'react-native';
import { F, C } from '../lib/theme';

export function EncryptionBadge() {
  return (
    <Text
      style={{
        fontFamily: F.mono,
        fontSize: 10,
        color: '#444444',
        textAlign: 'center',
      }}
    >
      🔒 end-to-end encrypted
    </Text>
  );
}
