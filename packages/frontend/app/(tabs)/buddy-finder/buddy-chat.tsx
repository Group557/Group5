import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter
} from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Icon from "@/components/ui/Icon";
import { initials } from "@/constants/mockChats";
import {
  layout,
  palette,
  radius,
  space,
  text
} from "@/constants/theme";
import { useAuth } from "@/context/AuthProvider";
import {
  buddyDisplayName,
  getBuddyProfile,
  type BuddyProfile
} from "@/utils/buddyProfile";
import {
  getMessages,
  sendMessage,
  subscribeToMessages,
  type ChatMessage
} from "@/utils/messages";
import { supabase } from "../../../../../utils/supabase";

const HEADER_AVATAR_SIZE = 36;
const BUBBLE_AVATAR_SIZE = 28;
const INTRO_AVATAR_SIZE = 88;





type AvatarProps = {
  name: string;
  size: number;
  /** Profile photo; falls back to initials when missing. */
  uri?: string | null;
};

function Avatar({ name, size, uri }: AvatarProps) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          styles.avatar,
          { width: size, height: size, borderRadius: size / 2 }
        ]}
        resizeMode="cover"
        accessibilityLabel={`${name}'s photo`}
      />
    );
  }
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 }
      ]}>
      <Text
        style={[styles.avatarText, { fontSize: size * 0.38 }]}>
        {initials(name)}
      </Text>
    </View>
  );
}



type BubbleProps = {
  message: ChatMessage;
  buddyName: string;
  buddyPhoto?: string | null;
  /** A time label sits above the first message of each time group. */
  showTime: boolean;
  /** The buddy's avatar only sits beside the last message in a run. */
  showAvatar: boolean;
};

function Bubble({
  message,
  buddyName,
  buddyPhoto,
  showTime,
  showAvatar
}: BubbleProps) {
  const isMine = message.sender === "me";

  return (
    <View>
      {showTime ? (
        <Text style={styles.timeLabel}>{message.time}</Text>
      ) : null}
      <View
        style={[
          styles.bubbleRow,
          isMine ? styles.bubbleRowMine : styles.bubbleRowTheirs
        ]}>
        {isMine ? null : showAvatar ? (
          <Avatar
            name={buddyName}
            size={BUBBLE_AVATAR_SIZE}
            uri={buddyPhoto}
          />
        ) : (
          <View style={styles.avatarSpacer} />
        )}
        <View
          style={[
            styles.bubble,
            isMine ? styles.bubbleMine : styles.bubbleTheirs
          ]}>
          <Text
            style={[
              styles.bubbleText,
              isMine && styles.bubbleTextMine
            ]}>
            {message.text}
          </Text>
        </View>
      </View>
    </View>
  );
}



export default function BuddyChatScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { session } = useAuth();

  const [buddy, setBuddy] = useState<BuddyProfile | null>(null);
  const [loadingBuddy, setLoadingBuddy] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!session || !id) {
        setLoadingBuddy(false);
        return;
      }
      setLoadingBuddy(true);
      getBuddyProfile(supabase, id)
        .then(setBuddy)
        .catch((err) => console.error("getBuddyProfile failed:", err))
        .finally(() => setLoadingBuddy(false));
    }, [session, id])
  );

  const buddyName = loadingBuddy ? "Loading..." : buddyDisplayName(buddy);
  const buddySubtitle = buddy?.username ? `@${buddy.username}` : "";
  const buddyPhoto = buddy?.profileUrl ?? null;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const myId = session?.user.id;

  useFocusEffect(
    useCallback(() => {
      if (!myId || !id) return;

      getMessages(supabase, myId, id)
        .then(setMessages)
        .catch((err) => console.error("getMessages failed:", err));

      const unsubscribe = subscribeToMessages(supabase, myId, id, (message) => {
        setMessages((current) =>
          current.some((m) => m.id === message.id) ? current : [...current, message]
        );
      });

      return unsubscribe;
    }, [myId, id])
  );

  const canSend = draft.trim().length > 0 && !sending;

  const handleSendPress = async () => {
    if (!canSend || !myId || !id) {
      return;
    }
    setSending(true);
    setSendError("");
    try {
      const saved = await sendMessage(supabase, myId, id, draft);
      setMessages((current) =>
        current.some((m) => m.id === saved.id) ? current : [...current, saved]
      );
      setDraft("");
    } catch (err) {
      console.error("sendMessage failed:", err);
      setSendError("Couldn't send. You can only message people you've matched with.");
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View
        style={[
          styles.screen,
          {
            paddingTop: Math.max(
              insets.top,
              layout.minTopInset
            ),
            paddingLeft: insets.left,
            paddingRight: insets.right
          }
        ]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={space.sm}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed
            ]}
            accessibilityRole="button"
            accessibilityLabel="Back">
            <Icon
              name={{
                ios: "chevron.left",
                android: "chevron_left",
                web: "chevron_left"
              }}
              size={20}
              color={palette.ink}
            />
          </Pressable>
          <Avatar
            name={buddyName}
            size={HEADER_AVATAR_SIZE}
            uri={buddyPhoto}
          />
          <View style={styles.headerText}>
            <Text
              style={styles.headerName}
              numberOfLines={1}
              accessibilityRole="header">
              {buddyName}
            </Text>
            {buddySubtitle ? (
              <Text
                style={styles.headerSubtitle}
                numberOfLines={1}>
                {buddySubtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Messages */}
        <FlatList
          ref={listRef}
          style={styles.flex}
          data={messages}
          keyExtractor={(message) => message.id}
          renderItem={({ item, index }) => {
            const previous = messages[index - 1];
            const next = messages[index + 1];
            return (
              <Bubble
                message={item}
                buddyName={buddyName}
                buddyPhoto={buddyPhoto}
                showTime={
                  !previous || previous.time !== item.time
                }
                showAvatar={
                  !next || next.sender !== item.sender
                }
              />
            );
          }}
          ListHeaderComponent={

            <View style={styles.intro}>
              <Avatar
                name={buddyName}
                size={INTRO_AVATAR_SIZE}
                uri={buddyPhoto}
              />
              <Text style={styles.introName}>{buddyName}</Text>
              {buddySubtitle ? (
                <Text style={styles.introSubtitle}>
                  {buddySubtitle}
                </Text>
              ) : null}
              <Pressable
                onPress={() => {
                  if (!id) return;
                  router.push({
                    pathname: "/buddy-finder/buddy-profile",
                    params: { id }
                  });
                }}
                style={({ pressed }) => [
                  styles.introButton,
                  pressed && styles.pressed
                ]}
                accessibilityRole="button"
                accessibilityLabel={`View ${buddyName}'s profile`}>
                <Text style={styles.introButtonText}>
                  View profile
                </Text>
              </Pressable>
            </View>
          }
          contentContainerStyle={styles.messages}
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: false })
          }
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />

        {/* Composer */}
        <View
          style={[
            styles.composerBar,
            { paddingBottom: insets.bottom + space.sm }
          ]}>
          {sendError ? (
            <Text style={styles.sendError}>{sendError}</Text>
          ) : null}
          <View style={styles.composer}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Message..."
              placeholderTextColor={palette.inkMuted}
              multiline
              style={styles.composerInput}
              accessibilityLabel="Message"
            />
            {canSend ? (
              <Pressable
                onPress={handleSendPress}
                hitSlop={space.sm}
                style={({ pressed }) => [
                  styles.sendButton,
                  pressed && styles.pressed
                ]}
                accessibilityRole="button"
                accessibilityLabel="Send">
                <Text style={styles.sendText}>Send</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}



const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  screen: {
    flex: 1,
    backgroundColor: palette.canvas
  },
  pressed: {
    opacity: layout.pressedOpacity
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: layout.screenGutter,
    paddingBottom: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.surfaceSage
  },
  backButton: {
    minHeight: layout.minTouch,
    justifyContent: "center"
  },
  headerText: {
    flex: 1,
    minWidth: 0
  },
  headerName: {
    ...text.bodyStrong,
    color: palette.ink
  },
  headerSubtitle: {
    ...text.caption,
    color: palette.inkMuted
  },

  // Avatar
  avatar: {
    backgroundColor: palette.surfaceSage,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  avatarText: {
    fontWeight: "700",
    color: palette.sage
  },
  avatarSpacer: {
    width: BUBBLE_AVATAR_SIZE
  },

  // Intro
  intro: {
    alignItems: "center",
    paddingVertical: space.xxl
  },
  introName: {
    ...text.title,
    color: palette.ink,
    marginTop: space.md
  },
  introSubtitle: {
    ...text.caption,
    color: palette.inkMuted,
    marginTop: 2
  },
  introButton: {
    minHeight: 36,
    justifyContent: "center",
    borderRadius: radius.sm,
    paddingHorizontal: space.lg,
    backgroundColor: palette.surfaceSage,
    marginTop: space.md
  },
  introButtonText: {
    ...text.label,
    color: palette.forest
  },

  // Messages
  messages: {
    paddingHorizontal: layout.screenGutter,
    paddingBottom: space.md
  },
  timeLabel: {
    ...text.label,
    color: palette.inkMuted,
    textAlign: "center",
    marginTop: space.lg,
    marginBottom: space.sm
  },
  bubbleRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: space.sm,
    marginTop: 2
  },
  bubbleRowMine: {
    justifyContent: "flex-end"
  },
  bubbleRowTheirs: {
    justifyContent: "flex-start"
  },
  bubble: {
    maxWidth: "75%",
    borderRadius: radius.lg,
    paddingHorizontal: space.md,
    paddingVertical: space.sm
  },
  bubbleMine: {
    backgroundColor: palette.forest
  },
  bubbleTheirs: {
    backgroundColor: palette.surface
  },
  bubbleText: {
    ...text.body,
    color: palette.ink
  },
  bubbleTextMine: {
    color: palette.onDark
  },

  // Composer
  composerBar: {
    paddingHorizontal: layout.screenGutter,
    paddingTop: space.sm,
    backgroundColor: palette.canvas
  },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.surfaceSage,
    paddingLeft: space.lg,
    paddingRight: space.md,
    minHeight: layout.minTouch
  },
  composerInput: {
    ...text.body,
    color: palette.ink,
    flex: 1,
    maxHeight: 120,
    paddingVertical: space.sm
  },
  sendButton: {
    marginLeft: space.sm,
    minHeight: layout.minTouch,
    justifyContent: "center"
  },
  sendText: {
    ...text.bodyStrong,
    color: palette.forest
  },
  sendError: {
    ...text.caption,
    color: "#B42318",
    textAlign: "center",
    marginBottom: space.xs
  }
});
