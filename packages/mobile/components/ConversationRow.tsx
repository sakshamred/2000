import { Pressable, View, Text } from 'react-native';
import { C, F, S } from '../lib/theme';

interface Props {
  username: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  onPress: () => void;
}

export function ConversationRow({
  username,
  lastMessage,
  timestamp,
  unread,
  onPress,
}: Props) {
  return (
    <Pressable onPress={onPress} style={{ paddingHorizontal: S.ph, paddingVertical: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {/* Avatar */}
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: unread ? C.text.primary : C.line,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: C.surface,
          }}
        >
          <Text style={{ fontFamily: F.serif, fontSize: 16, color: C.text.primary }}>
            {username.slice(0, 2).toUpperCase()}
          </Text>
        </View>

        {/* Content */}
        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 4,
            }}
          >
            <Text
              style={{
                fontFamily: unread ? F.monoBold : F.mono,
                fontSize: 15,
                color: C.text.primary,
              }}
            >
              {username}
            </Text>
            <Text style={{ fontFamily: F.mono, fontSize: 11, color: C.text.secondary }}>
              {timestamp}
            </Text>
          </View>
          <Text
            style={{
              fontFamily: F.mono,
              fontSize: 13,
              color: unread ? C.text.primary : C.text.secondary,
            }}
            numberOfLines={1}
          >
            {lastMessage}
          </Text>
        </View>

        {/* Unread dot */}
        {unread && (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: C.text.primary,
            }}
          />
        )}
      </View>

      {/* Separator */}
      <View
        style={{
          height: 1,
          backgroundColor: C.line,
          marginLeft: 58,
          marginTop: 14,
        }}
      />
    </Pressable>
  );
}
