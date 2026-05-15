import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { decryptMessage, decodeBase64 } from '../lib/crypto';

export interface ConversationItem {
  id: string;
  otherUserId: string;
  otherUsername: string;
  otherPublicKey: string;
  lastMessage: string;
  lastMessageAt: string;
  unread: boolean;
}

export function useHome(userId: string | undefined) {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [pinnedUsernames, setPinnedUsernames] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadConversations = useCallback(async () => {
    if (!userId) return;
    setLoading(true);

    try {
      // Get all conversations where user is a participant
      const { data: convos, error } = await supabase
        .from('conversations')
        .select('*')
        .or(`participant_a.eq.${userId},participant_b.eq.${userId}`)
        .order('created_at', { ascending: false });

      if (error || !convos) {
        setLoading(false);
        return;
      }

      const items: ConversationItem[] = [];

      for (const convo of convos) {
        const otherId =
          convo.participant_a === userId
            ? convo.participant_b
            : convo.participant_a;

        // Get other user info
        const { data: otherUser } = await supabase
          .from('users')
          .select('username, public_key')
          .eq('id', otherId)
          .single();

        if (!otherUser) continue;

        // Get last message
        const { data: msgs } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', convo.id)
          .order('created_at', { ascending: false })
          .limit(1);

        let lastMessage = '';
        let lastMessageAt = convo.created_at;

        if (msgs && msgs.length > 0) {
          const msg = msgs[0];
          lastMessageAt = msg.created_at;
          try {
            lastMessage = await decryptMessage(
              msg.ciphertext,
              msg.nonce,
              decodeBase64(otherUser.public_key)
            );
          } catch {
            lastMessage = '[encrypted]';
          }
        }

        items.push({
          id: convo.id,
          otherUserId: otherId,
          otherUsername: otherUser.username,
          otherPublicKey: otherUser.public_key,
          lastMessage,
          lastMessageAt,
          unread: false,
        });
      }

      // Sort by last message time
      items.sort(
        (a, b) =>
          new Date(b.lastMessageAt).getTime() -
          new Date(a.lastMessageAt).getTime()
      );

      setConversations(items);

      // Use first 5 as pinned
      setPinnedUsernames(items.slice(0, 5).map((c) => c.otherUsername));
    } catch (e) {
      console.error('Error loading conversations:', e);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Subscribe to new messages for real-time updates
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('home-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        () => {
          // Reload conversations when any new message arrives
          loadConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, loadConversations]);

  return { conversations, pinnedUsernames, loading, refresh: loadConversations };
}
