import { View, Text } from 'react-native';
import { C, F, S } from '../lib/theme';

interface Props {
  text: string;
  isSent: boolean;
  isFirst: boolean;
  isLast: boolean;
  timestamp?: string;
}

export function MessageBubble({ text, isSent, isFirst, isLast, timestamp }: Props) {
  const bubbleBg = isSent ? C.bubble.sent : C.bubble.received;
  const textColor = isSent ? C.bubble.sentText : C.bubble.receivedText;

  const borderRadius = {
    borderTopLeftRadius: isSent ? 18 : isFirst ? 18 : 4,
    borderTopRightRadius: isSent ? (isFirst ? 18 : 4) : 18,
    borderBottomLeftRadius: isSent ? 18 : isLast ? 18 : 4,
    borderBottomRightRadius: isSent ? (isLast ? 18 : 4) : 18,
  };

  return (
    <View
      style={{
        alignSelf: isSent ? 'flex-end' : 'flex-start',
        maxWidth: S.bubbleMaxWidth,
        marginBottom: isLast ? S.groupGap : S.gap,
      }}
    >
      <View
        style={{
          backgroundColor: bubbleBg,
          paddingHorizontal: 14,
          paddingVertical: 10,
          ...borderRadius,
        }}
      >
        <Text
          style={{
            fontFamily: F.mono,
            fontSize: 15,
            color: textColor,
            lineHeight: 22,
          }}
        >
          {text}
        </Text>
      </View>
      {isLast && timestamp && (
        <Text
          style={{
            fontFamily: F.mono,
            fontSize: 10,
            color: C.text.secondary,
            marginTop: 4,
            textAlign: isSent ? 'right' : 'left',
            paddingHorizontal: 4,
          }}
        >
          {timestamp}
        </Text>
      )}
    </View>
  );
}
