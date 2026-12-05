import type { SupabaseClient } from "@supabase/supabase-js";

export type ChatMessage = {
  id: string;
  sender: "me" | "them";
  text: string;
  time: string;
};

type MessageRow = {
  id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  created_at: string;
};

export function formatMessageTime(iso: string) {
  const date = new Date(iso);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const suffix = hours < 12 ? "AM" : "PM";
  return `${hours % 12 || 12}:${minutes} ${suffix}`;
}

function toChatMessage(row: MessageRow, myId: string): ChatMessage {
  return {
    id: row.id,
    sender: row.sender_id === myId ? "me" : "them",
    text: row.body,
    time: formatMessageTime(row.created_at),
  };
}

export async function getMessages(
  client: SupabaseClient,
  myId: string,
  buddyId: string
): Promise<ChatMessage[]> {
  const { data, error } = await client
    .from("messages")
    .select("id, sender_id, recipient_id, body, created_at")
    .or(
      `and(sender_id.eq.${myId},recipient_id.eq.${buddyId}),` +
        `and(sender_id.eq.${buddyId},recipient_id.eq.${myId})`
    )
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data as MessageRow[]).map((row) => toChatMessage(row, myId));
}

export async function sendMessage(
  client: SupabaseClient,
  myId: string,
  buddyId: string,
  text: string
): Promise<ChatMessage> {
  const { data, error } = await client
    .from("messages")
    .insert({ sender_id: myId, recipient_id: buddyId, body: text.trim() })
    .select("id, sender_id, recipient_id, body, created_at")
    .single<MessageRow>();

  if (error) throw error;
  return toChatMessage(data, myId);
}

export function subscribeToMessages(
  client: SupabaseClient,
  myId: string,
  buddyId: string,
  onMessage: (message: ChatMessage) => void
): () => void {
  const channel = client
    .channel(`messages:${myId}:${buddyId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `recipient_id=eq.${myId}`,
      },
      (payload) => {
        const row = payload.new as MessageRow;
        if (row.sender_id === buddyId) {
          onMessage(toChatMessage(row, myId));
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}