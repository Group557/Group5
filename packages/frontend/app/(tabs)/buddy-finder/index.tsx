import { useRouter } from "expo-router";
import { useState } from "react";
import {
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

const ACTION_SIZE = 64;
const SMALL_ACTION_SIZE = 48;
/** Photo frame is 500 wide by 530 long. */
const PHOTO_ASPECT_RATIO = 500 / 530;
const PILL_HEIGHT = 36;
/** Extends the pills' touch area to the platform minimum. */
const PILL_HIT_SLOP = (layout.minTouch - PILL_HEIGHT) / 2;

/* ------------------------------------------------------------------ *
 * Detail preview
 * ------------------------------------------------------------------ */

type DetailPreviewProps = {
  label: string;
  value: string;
};

/**
 * One line per detail so the card never needs to scroll; the
 * profile screen shows the full text.
 */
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

/* ------------------------------------------------------------------ *
 * Screen
 * ------------------------------------------------------------------ */

export default function BuddyFinderScreen() {
  // Insets come from the provider Expo Router mounts at the root.
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // Undo only brings back the most recent pass.
  const [canUndo, setCanUndo] = useState(false);

  const handleFiltersPress = () => {
    router.push("/buddy-finder/buddy-filters");
  };

  const handleMyProfilePress = () => {
    router.push("/buddy-finder/buddy-my-profile");
  };

  const handleUndoPress = () => {
    // TODO: bring back the buddy that was just passed
    setCanUndo(false);
  };

  const handlePassPress = () => {
    // TODO: pass on this buddy
    setCanUndo(true);
  };

  const handleViewProfilePress = () => {
    router.push("/buddy-finder/buddy-profile");
  };

  const handleMessagePress = () => {
    // TODO: pass this buddy's id once profiles come from the backend
    router.push("/buddy-finder/buddy-chat");
  };

  const handleInboxPress = () => {
    router.push("/buddy-finder/buddy-messages");
  };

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
                <Text style={styles.pillOutlinedText}>
                  Filters
                </Text>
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
                <Text style={styles.pillSolidText}>
                  My Profile
                </Text>
              </Pressable>
            </View>
          </View>
          <Text style={globalStyles.subtitle}>
            Connect with others who match your workout style or
            fitness goals
          </Text>
        </View>

        {/* Profile card */}
        <View style={styles.card}>
          <View style={styles.photo}>
            <Text style={styles.photoText}>
              Photo will show here
            </Text>
          </View>

          <Text style={styles.cardTitle}>Name, Age</Text>
          <Text style={styles.cardSubtitle}>
            Major and year will show here
          </Text>

          <View style={styles.details}>
            <DetailPreview
              label="Gym goals"
              value="Gym goals will show here"
            />
            <DetailPreview
              label="Workout style"
              value="Workout style will show here"
            />
            <DetailPreview
              label="Schedule"
              value="Schedule will show here"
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
            <Text style={styles.viewProfileText}>
              View profile
            </Text>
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
        </View>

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
            onPress={handleMessagePress}
            style={({ pressed }) => [
              styles.action,
              styles.actionMessage,
              pressed && styles.pressed
            ]}
            accessibilityRole="button"
            accessibilityLabel="Message">
            <Icon
              name={{
                ios: "envelope.fill",
                android: "mail",
                web: "mail"
              }}
              size={26}
              color={palette.onDark}
            />
          </Pressable>
          <Pressable
            onPress={handlePassPress}
            style={({ pressed }) => [
              styles.action,
              styles.actionOutlined,
              pressed && styles.pressed
            ]}
            accessibilityRole="button"
            accessibilityLabel="Pass">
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

/* ------------------------------------------------------------------ *
 * Styles
 * ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.canvas
  },
  scroll: {
    flex: 1
  },
  // Scrolls on short phones, where the card and buttons don't fit.
  content: {
    flexGrow: 1,
    // Same as the other tabs, so the POLYFIT label doesn't jump.
    paddingHorizontal: space.xl,
    paddingTop: 28
  },
  pressed: {
    opacity: layout.pressedOpacity
  },

  // Header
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

  // Profile card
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
    marginBottom: space.lg
  },
  photoText: {
    ...text.caption,
    color: palette.inkMuted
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
    marginTop: space.md
  },
  viewProfileText: {
    ...text.bodyStrong,
    color: palette.forest
  },

  // Actions
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.xxl
  },
  // Undo and inbox sit one gap outside the message and pass buttons,
  // measured from the centre line, so those two stay centred.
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
