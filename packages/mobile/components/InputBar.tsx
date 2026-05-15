import { useState } from 'react';
import { View, TextInput, Pressable, Text } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, F, S } from '../lib/theme';

interface Props {
  onSend: (text: string) => void;
}

export function InputBar({ onSend }: Props) {
  const [text, setText] = useState('');

  const handleSend = async () => {
    if (!text.trim()) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSend(text.trim());
    setText('');
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        backgroundColor: C.bg,
        borderTopWidth: 1,
        borderTopColor: C.line,
        paddingHorizontal: S.ph,
        paddingVertical: 12,
        paddingBottom: 28,
        gap: 12,
      }}
    >
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="message"
        placeholderTextColor={C.text.ghost}
        multiline
        style={{
          flex: 1,
          fontFamily: F.mono,
          fontSize: 16,
          color: C.text.primary,
          maxHeight: 120,
          lineHeight: 22,
        }}
      />
      {text.trim().length > 0 && (
        <Pressable
          onPress={handleSend}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: C.text.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: C.bg, fontSize: 16, fontFamily: F.monoBold }}>
            ↑
          </Text>
        </Pressable>
      )}
    </View>
  );
}
