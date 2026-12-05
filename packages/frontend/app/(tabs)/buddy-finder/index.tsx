import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Icon from "@/components/ui/Icon";
import { BrandLabel } from "@/components/ui/ScreenHeader";
import { globalStyles } from "@/constants/globalStyles";
import {
  layout,
  palette,
  radius,
  space,
  text
} from "@/constants/theme";
import { useAuth } from "@/context/AuthProvider";
import { likeBuddy } from "@/utils/buddyLikes";
import {
  describeMatch,
  getBuddyMatches,
  type BuddyMatch
} from "@/utils/buddyMatches";
import { supabase } from "../../../../../utils/supabase";

const ACTION_SIZE = 64;
const SMALL_ACTION_SIZE = 48;
const PHOTO_ASPECT_RATIO = 500 / 530;
const PILL_HEIGHT = 36;
const PILL_HIT_SLOP = (layout.minTouch - PILL_HEIGHT) / 2;


type DetailPreviewProps = {
  label: string;
  value: string;
};

function DetailPreview({ label, value }: DetailPreviewProps) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}


export default function BuddyFinderScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useAuth();

  const [matches, setMatches] = useState<BuddyMatch[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [canUndo, setCanUndo] = useState(false);
  const [justMatched, setJustMatched] = useState<BuddyMatch | null>(null);
  const [liking, setLiking] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!session) return;
      setLoading(true);
      setErrorMessage("");
      getBuddyMatches(supabase)
        .then((results) => {
          setMatches(results);
          setCurrentIndex(0);
          setCanUndo(false);
          setJustMatched(null);
        })
        .catch((err) => {
          console.error("getBuddyMatches failed:", err);
          setErrorMessage("Couldn't load matches. Please try again.");
        })
        .finally(() => setLoading(false));
    }, [session])
  );

  const currentMatch: BuddyMatch | undefined = matches[currentIndex];

  const handleFiltersPress = () => {
    router.push("/buddy-finder/buddy-filters");
  };

  const handleMyProfilePress = () => {
    router.push("/buddy-finder/buddy-my-profile");
  };

  const handleUndoPress = () => {
    setCurrentIndex((i) => Math.max(i - 1, 0));
    setCanUndo(false);
  };

  const handlePassPress = () => {
    if (!currentMatch) return;
    setCurrentIndex((i) => i + 1);
    setCanUndo(true);
  };

  const handleViewProfilePress = () => {
    if (!currentMatch) return;
    router.push({
      pathname: "/buddy-finder/buddy-profile",
      params: { id: currentMatch.id }
    });
  };

  const handleMatchPress = async () => {
    if (!currentMatch || liking) return;
    setLiking(true);
    try {
      const { matched } = await likeBuddy(supabase, currentMatch.id);
      if (matched) {
        setJustMatched(currentMatch);
      }
      setCurrentIndex((i) => i + 1);
      setCanUndo(false); 
    } catch (err) {
      console.error("likeBuddy failed:", err);
      setErrorMessage("Couldn't save that. Please try again.");
    } finally {
      setLiking(false);
    }
  };

  const handleMessageMatchPress = () => {
    if (!justMatched) return;
    const id = justMatched.id;
    setJustMatched(null);
    router.push({
      pathname: "/buddy-finder/buddy-chat",
      params: { id }
    });
  };

  const handleKeepBrowsingPress = () => {
    setJustMatched(null);
  };

  const handleInboxPress = () => {
    router.push("/buddy-finder/buddy-messages");
  };


  let cardBody;
  if (justMatched) {
    const matchName =
      justMatched.firstName ??
      (justMatched.username ? `@${justMatched.username}` : "your new buddy");
    cardBody = (
      <View style={styles.statusBox}>
        <Icon
          name={{ ios: "heart.fill", android: "favorite", web: "favorite" }}
          size={48}
          color={palette.gold}
        />
        <Text style={styles.statusTitle}>It&apos;s a match!</Text>
        <Text style={styles.statusText}>
          You and {matchName} want to train together. Say hi!
        </Text>
        <Pressable
          onPress={handleMessageMatchPress}
          style={({ pressed }) => [
            styles.viewProfile,
            pressed && styles.pressed
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Message ${matchName}`}>
          <Text style={styles.viewProfileText}>Send a message</Text>
        </Pressable>
        <Pressable
          onPress={handleKeepBrowsingPress}
          style={({ pressed }) => [
            styles.keepBrowsing,
            pressed && styles.pressed
          ]}
          accessibilityRole="button"
          accessibilityLabel="Keep browsing">
          <Text style={styles.keepBrowsingText}>Keep browsing</Text>
        </Pressable>
      </View>
    );
  } else if (loading) {
    cardBody = (
      <View style={styles.statusBox}>
        <ActivityIndicator color={palette.forest} />
        <Text style={styles.statusText}>Finding your matches...</Text>
      </View>
    );
  } else if (errorMessage) {
    cardBody = (
      <View style={styles.statusBox}>
        <Text style={styles.statusText}>{errorMessage}</Text>
      </View>
    );
  } else if (!currentMatch) {
    cardBody = (
      <View style={styles.statusBox}>
        <Text style={styles.statusTitle}>
          {matches.length === 0 ? "No matches yet" : "You're all caught up"}
        </Text>
        <Text style={styles.statusText}>
          {matches.length === 0
            ? "Set or widen your filters to find buddies."
            : "Check back later, or widen your filters."}
        </Text>
        <Pressable
          onPress={handleFiltersPress}
          style={({ pressed }) => [
            styles.viewProfile,
            pressed && styles.pressed
          ]}
          accessibilityRole="button"
          accessibilityLabel="Open filters">
          <Text style={styles.viewProfileText}>Open filters</Text>
        </Pressable>
      </View>
    );
  } else {
    const name =
      currentMatch.firstName ??
      (currentMatch.username ? `@${currentMatch.username}` : "PolyFit member");

    cardBody = (
      <>
        <View style={styles.photo}>
          {currentMatch.profileUrl ? (
            <Image
              source={{ uri: currentMatch.profileUrl }}
              style={styles.photoImage}
              resizeMode="cover"
              accessibilityLabel={`${name}'s photo`}
            />
          ) : (
            <Icon
              name={{ ios: "person.fill", android: "person", web: "person" }}
              size={64}
              color={palette.inkMuted}
            />
          )}
        </View>

        <Text style={styles.cardTitle}>{name}</Text>
        <Text style={styles.cardSubtitle}>{describeMatch(currentMatch)}</Text>

        <View style={styles.details}>
          <DetailPreview
            label="Shared goals"
            value={
              currentMatch.sharedGoals.length > 0
                ? currentMatch.sharedGoals.join(", ")
                : "None in common yet"
            }
          />
          <DetailPreview
            label="Shared schedule"
            value={
              currentMatch.sharedAvailability.length > 0
                ? currentMatch.sharedAvailability.join(", ")
                : "No overlapping times"
            }
          />
        </View>

        {/* Full details and posts live on the profile screen. */}
        <Pressable
          onPress={handleViewProfilePress}
          style={({ pressed }) => [
            styles.viewProfile,
            pressed && styles.pressed
          ]}
          accessibilityRole="button"
          accessibilityLabel="View profile"
          accessibilityHint="Opens this person's goals, schedule and posts">
          <Text style={styles.viewProfileText}>View profile</Text>
          <Icon
            name={{
              ios: "chevron.right",
              android: "chevron_right",
              web: "chevron_right"
            }}
            size={16}
            color={palette.forest}
          />
        </Pressable>
      </>
    );
  }

  const hasMatch =
    !loading && !errorMessage && !justMatched && !!currentMatch;

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right
        }
      ]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + space.xxl }
        ]}
        showsVerticalScrollIndicator={false}>
        <BrandLabel />

        {/* Header: same eyebrow and title sizes as the other tabs */}
        <View style={styles.header}>
          <Text style={globalStyles.eyebrow}>FIND YOUR FIT</Text>
          <View style={styles.titleRow}>
            {/* Shrinks a little on narrow phones so the buttons fit. */}
            <Text
              style={[globalStyles.pageTitle, styles.title]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              accessibilityRole="header">
              Buddy Finder
            </Text>
            <View style={styles.headerActions}>
              <Pressable
                onPress={handleFiltersPress}
                hitSlop={PILL_HIT_SLOP}
                style={({ pressed }) => [
                  styles.pill,
                  styles.pillOutlined,
                  pressed && styles.pressed
                ]}
                accessibilityRole="button"
                accessibilityLabel="Filters">
                <Text style={styles.pillOutlinedText}>Filters</Text>
              </Pressable>
              <Pressable
                onPress={handleMyProfilePress}
                hitSlop={PILL_HIT_SLOP}
                style={({ pressed }) => [
                  styles.pill,
                  styles.pillSolid,
                  pressed && styles.pressed
                ]}
                accessibilityRole="button"
                accessibilityLabel="My Profile">
                <Text style={styles.pillSolidText}>My Profile</Text>
              </Pressable>
            </View>
          </View>
          <Text style={globalStyles.subtitle}>
            Connect with others who match your workout style or
            fitness goals
          </Text>
        </View>

        {/* Profile card */}
        <View style={styles.card}>{cardBody}</View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            onPress={handleUndoPress}
            disabled={!canUndo}
            style={({ pressed }) => [
              styles.action,
              styles.actionSmall,
              styles.actionUndoPosition,
              styles.actionOutlined,
              !canUndo && styles.actionDisabled,
              pressed && styles.pressed
            ]}
            accessibilityRole="button"
            accessibilityLabel="Undo"
            accessibilityHint="Brings back the last person you passed"
            accessibilityState={{ disabled: !canUndo }}>
            <Icon
              name={{
                ios: "arrow.uturn.backward",
                android: "undo",
                web: "undo"
              }}
              size={20}
              color={palette.forest}
            />
          </Pressable>
          <Pressable
            onPress={handleMatchPress}
            disabled={!hasMatch || liking}
            style={({ pressed }) => [
              styles.action,
              styles.actionMessage,
              (!hasMatch || liking) && styles.actionDisabled,
              pressed && styles.pressed
            ]}
            accessibilityRole="button"
            accessibilityLabel="Match"
            accessibilityHint="Likes this person. If they like you back, you can chat."
            accessibilityState={{ disabled: !hasMatch || liking }}>
            <Icon
              name={{
                ios: "heart.fill",
                android: "favorite",
                web: "favorite"
              }}
              size={26}
              color={palette.onDark}
            />
          </Pressable>
          <Pressable
            onPress={handlePassPress}
            disabled={!hasMatch}
            style={({ pressed }) => [
              styles.action,
              styles.actionOutlined,
              !hasMatch && styles.actionDisabled,
              pressed && styles.pressed
            ]}
            accessibilityRole="button"
            accessibilityLabel="Pass"
            accessibilityState={{ disabled: !hasMatch }}>
            <Icon
              name={{
                ios: "xmark",
                android: "close",
                web: "close"
              }}
              size={24}
              color={palette.forest}
            />
          </Pressable>
          <Pressable
            onPress={handleInboxPress}
            style={({ pressed }) => [
              styles.action,
              styles.actionSmall,
              styles.actionInboxPosition,
              styles.actionOutlined,
              pressed && styles.pressed
            ]}
            accessibilityRole="button"
            accessibilityLabel="Messages"
            accessibilityHint="Opens your conversations">
            <Icon
              name={{
                ios: "paperplane",
                android: "send",
                web: "send"
              }}
              size={20}
              color={palette.forest}
            />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas
  },
  scroll: {
    flex: 1
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: space.xl,
    paddingTop: 28
  },
  pressed: {
    opacity: layout.pressedOpacity
  },

  header: {
    marginBottom: 22
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  title: {
    flexShrink: 1,
    marginRight: space.md
  },
  headerActions: {
    flexDirection: "row",
    gap: space.sm
  },
  pill: {
    height: PILL_HEIGHT,
    justifyContent: "center",
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    borderWidth: 1.5
  },
  pillOutlined: {
    backgroundColor: palette.surface,
    borderColor: palette.forest
  },
  pillOutlinedText: {
    ...text.label,
    color: palette.forest
  },
  pillSolid: {
    backgroundColor: palette.forest,
    borderColor: palette.forest
  },
  pillSolidText: {
    ...text.label,
    color: palette.onDark
  },

  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.xl
  },
  photo: {
    width: "100%",
    aspectRatio: PHOTO_ASPECT_RATIO,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.lg,
    overflow: "hidden"
  },
  photoImage: {
    width: "100%",
    height: "100%"
  },
  cardTitle: {
    ...text.title,
    color: palette.ink
  },
  cardSubtitle: {
    ...text.caption,
    color: palette.inkMuted,
    marginTop: 2
  },
  details: {
    gap: space.sm,
    marginTop: space.md
  },
  detail: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm
  },
  detailLabel: {
    ...text.eyebrow,
    color: palette.sage
  },
  detailValue: {
    ...text.caption,
    color: palette.ink,
    marginTop: 2
  },
  viewProfile: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.xs,
    minHeight: layout.minTouch,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceSage,
    marginTop: space.md,
    alignSelf: "stretch"
  },
  viewProfileText: {
    ...text.bodyStrong,
    color: palette.forest
  },

  keepBrowsing: {
    minHeight: layout.minTouch,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch"
  },
  keepBrowsingText: {
    ...text.bodyStrong,
    color: palette.inkMuted
  },

  statusBox: {
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    paddingVertical: space.xxl
  },
  statusTitle: {
    ...text.title,
    color: palette.ink,
    textAlign: "center"
  },
  statusText: {
    ...text.caption,
    color: palette.inkMuted,
    textAlign: "center"
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.xxl
  },

  actionUndoPosition: {
    position: "absolute",
    right: "50%",
    marginRight: ACTION_SIZE + space.xxl / 2 + space.lg
  },
  actionInboxPosition: {
    position: "absolute",
    left: "50%",
    marginLeft: ACTION_SIZE + space.xxl / 2 + space.lg
  },
  action: {
    width: ACTION_SIZE,
    height: ACTION_SIZE,
    borderRadius: ACTION_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5
  },
  actionOutlined: {
    backgroundColor: palette.surface,
    borderColor: palette.forest
  },
  actionSmall: {
    width: SMALL_ACTION_SIZE,
    height: SMALL_ACTION_SIZE,
    borderRadius: SMALL_ACTION_SIZE / 2
  },
  actionDisabled: {
    opacity: 0.4
  },
  actionMessage: {
    backgroundColor: palette.gold,
    borderColor: palette.gold
  }
});
