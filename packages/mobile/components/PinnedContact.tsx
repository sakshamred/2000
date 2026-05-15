import { Pressable, View, Text } from 'react-native';
import { C, F } from '../lib/theme';

interface Props {
  username: string;
  onPress: () => void;
}

export function PinnedContact({ username, onPress }: Props) {
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <Pressable onPress={onPress} style={{ alignItems: 'center', marginRight: 20 }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          borderWidth: 1,
          borderColor: C.line,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: C.surface,
        }}
      >
        <Text style={{ fontFamily: F.serif, fontSize: 18, color: C.text.primary }}>
          {initials}
        </Text>
      </View>
      <Text
        style={{
          fontFamily: F.mono,
          fontSize: 10,
          color: C.text.secondary,
          marginTop: 6,
          maxWidth: 52,
          textAlign: 'center',
        }}
        numberOfLines={1}
      >
        {username}
      </Text>
    </Pressable>
  );
}
