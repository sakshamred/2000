import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import {
  encryptMessage,
  decryptMessage,
  decodeBase64,
} from '../lib/crypto';

export interface DecryptedMessage {
  id: string;
  text: string;
  isSent: boolean;
  createdAt: string;
}

export function useConversation(
  conversationId: string,
  otherUserPublicKey: string,
  currentUserId: string
) {
  const [messages, setMessages] = useState<DecryptedMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    const { data: msgs, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error || !msgs) {
      setLoading(false);
      return;
    }

    const otherPubKey = decodeBase64(otherUserPublicKey);
    const decrypted: DecryptedMessage[] = [];

    for (const msg of msgs) {
      const isSent = msg.sender_id === currentUserId;
      let text: string;
      try {
        text = await decryptMessage(msg.ciphertext, msg.nonce, otherPubKey);
      } catch {
        text = '[decryption failed]';
      }
      decrypted.push({
        id: msg.id,
        text,
        isSent,
        createdAt: msg.created_at,
      });
    }

    setMessages(decrypted);
    setLoading(false);
  }, [conversationId, otherUserPublicKey, currentUserId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload) => {
          const msg = payload.new as any;
          const isSent = msg.sender_id === currentUserId;
          const otherPubKey = decodeBase64(otherUserPublicKey);

          let text: string;
          try {
            text = await decryptMessage(msg.ciphertext, msg.nonce, otherPubKey);
          } catch {
            text = '[decryption failed]';
          }

          setMessages((prev) => {
            // Avoid duplicates
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [
              ...prev,
              {
                id: msg.id,
                text,
                isSent,
                createdAt: msg.created_at,
              },
            ];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, otherUserPublicKey, currentUserId]);

  const sendMessage = async (text: string) => {
    const otherPubKey = decodeBase64(otherUserPublicKey);
    const { ciphertext, nonce } = await encryptMessage(text, otherPubKey);

    await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: currentUserId,
      ciphertext,
      nonce,
    });
  };

  return { messages, loading, sendMessage };
}
