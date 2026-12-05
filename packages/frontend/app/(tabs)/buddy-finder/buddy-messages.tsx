import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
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
import { getMyMatches, type MutualMatch } from "@/utils/buddyLikes";
import { supabase } from "../../../../../utils/supabase";

const AVATAR_SIZE = 56;

function nameFor(match: MutualMatch) {
  return (
    match.firstName ??
    (match.username ? `@${match.username}` : "PolyFit member")
  );
}

function formatMatchedAt(iso: string) {
  const date = new Date(iso);
  const isToday = date.toDateString() === new Date().toDateString();
  return isToday
    ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString([], { month: "short", day: "numeric" });
}



type ChatRowProps = {
  match: MutualMatch;
  onPress: () => void;
};

function ChatRow({ match, onPress }: ChatRowProps) {
  const name = nameFor(match);
  const preview = match.lastMessage
    ? match.lastMessageMine
      ? `You: ${match.lastMessage}`
      : match.lastMessage
    : "New match. Say hi!";
  const time = formatMatchedAt(match.lastMessageAt ?? match.matchedAt);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && styles.pressed
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${preview}, ${time}`}>
      {match.profileUrl ? (
        <Image
          source={{ uri: match.profileUrl }}
          style={styles.avatar}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(name)}</Text>
        </View>
      )}

      <View style={styles.rowText}>
        <Text style={styles.rowName} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.rowPreview} numberOfLines={1}>
          {preview}
        </Text>
      </View>

      <Text style={styles.rowTime}>{time}</Text>
    </Pressable>
  );
}



export default function BuddyMessagesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useAuth();

  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<MutualMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      if (!session) return;
      setLoading(true);
      setErrorMessage("");
      getMyMatches(supabase)
        .then(setMatches)
        .catch((err) => {
          console.error("getMyMatches failed:", err);
          setErrorMessage("Couldn't load your messages. Please try again.");
        })
        .finally(() => setLoading(false));
    }, [session])
  );

  const search = query.trim().toLowerCase();
  const visibleMatches = search
    ? matches.filter((match) =>
        nameFor(match).toLowerCase().includes(search)
      )
    : matches;

  let emptyText = "No conversations found.";
  if (errorMessage) emptyText = errorMessage;
  else if (matches.length === 0)
    emptyText = "No matches yet. Match with someone in Buddy Finder to start chatting.";

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(insets.top, layout.minTopInset),
          paddingLeft: insets.left,
          paddingRight: insets.right
        }
      ]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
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
            size={18}
            color={palette.sage}
          />
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          Messages
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Search */}
      <View style={styles.search}>
        <Icon
          name={{
            ios: "magnifyingglass",
            android: "search",
            web: "search"
          }}
          size={16}
          color={palette.inkMuted}
        />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search"
          placeholderTextColor={palette.inkMuted}
          autoCorrect={false}
          style={styles.searchInput}
          accessibilityLabel="Search messages"
        />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loading} color={palette.forest} />
      ) : (
        <FlatList
          data={visibleMatches}
          keyExtractor={(match) => match.id}
          renderItem={({ item }) => (
            <ChatRow
              match={item}
              onPress={() =>
                router.push({
                  pathname: "/buddy-finder/buddy-chat",
                  params: { id: item.id }
                })
              }
            />
          )}
          ListEmptyComponent={<Text style={styles.empty}>{emptyText}</Text>}
          contentContainerStyle={{
            paddingBottom: insets.bottom + space.xxl
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}



const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas
  },
  pressed: {
    opacity: layout.pressedOpacity
  },
  loading: {
    marginTop: space.xxl
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: layout.screenGutter,
    marginBottom: space.sm
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
    minWidth: 64,
    minHeight: layout.minTouch
  },
  backLabel: {
    ...text.bodyStrong,
    color: palette.sage
  },
  title: {
    ...text.title,
    color: palette.ink,
    textAlign: "center",
    flex: 1
  },
  headerSpacer: {
    minWidth: 64
  },

  // Search
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    backgroundColor: palette.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    marginHorizontal: layout.screenGutter,
    marginBottom: space.md
  },
  searchInput: {
    ...text.body,
    color: palette.ink,
    flex: 1,
    minHeight: 40
  },

  // Inbox rows
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: layout.screenGutter,
    paddingVertical: space.sm,
    minHeight: AVATAR_SIZE + space.lg
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: palette.surfaceSage,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  avatarText: {
    ...text.heading,
    color: palette.sage
  },
  rowText: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: space.md
  },
  rowName: {
    ...text.body,
    color: palette.ink
  },
  rowPreview: {
    ...text.caption,
    color: palette.inkMuted,
    marginTop: 2
  },
  rowTime: {
    ...text.caption,
    color: palette.inkMuted
  },
  empty: {
    ...text.body,
    color: palette.inkMuted,
    textAlign: "center",
    marginTop: space.xxl,
    paddingHorizontal: layout.screenGutter
  }
});
