import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter
} from "expo-router";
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
import { supabase } from "../../../../../utils/supabase";

const PHOTO_ASPECT_RATIO = 500 / 530;


type DetailProps = {
  label: string;
  value: string;
};

function Detail({ label, value }: DetailProps) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}



export default function BuddyProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { session } = useAuth();

  const [buddy, setBuddy] = useState<BuddyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      if (!session || !id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setErrorMessage("");
      getBuddyProfile(supabase, id)
        .then(setBuddy)
        .catch((err) => {
          console.error("getBuddyProfile failed:", err);
          setErrorMessage("Couldn't load this profile. Please try again.");
        })
        .finally(() => setLoading(false));
    }, [session, id])
  );

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/buddy-finder");
    }
  };

  const name = buddyDisplayName(buddy);
  const nameWithAge =
    buddy?.age !== null && buddy?.age !== undefined ? `${name}, ${buddy.age}` : name;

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
          onPress={handleBackPress}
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
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + space.xxl }
        ]}
        showsVerticalScrollIndicator={false}>
        {/* Profile */}
        {loading ? (
          <ActivityIndicator style={styles.loading} color={palette.forest} />
        ) : !buddy ? (
          <View style={styles.card}>
            <Text style={styles.statusText}>
              {errorMessage || "This profile isn't available."}
            </Text>
          </View>
        ) : (
          <View style={styles.card}>
            <View style={styles.photo}>
              {buddy.profileUrl ? (
                <Image
                  source={{ uri: buddy.profileUrl }}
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

            <Text style={styles.name} accessibilityRole="header">
              {nameWithAge}
            </Text>
            {buddy.majorYear || buddy.username ? (
              <Text style={styles.subtitle}>
                {buddy.majorYear ?? `@${buddy.username}`}
              </Text>
            ) : null}

            <View style={styles.details}>
              <Detail
                label="Gym goals"
                value={buddy.goals.length > 0 ? buddy.goals.join(", ") : "Not shared yet"}
              />
              <Detail
                label="Workout style"
                value={buddy.workoutStyle ?? "Not shared yet"}
              />
              <Detail
                label="Schedule"
                value={
                  buddy.availability.length > 0
                    ? buddy.availability.join(", ")
                    : "Not shared yet"
                }
              />
            </View>

            {buddy.bio ? <Text style={styles.bio}>{buddy.bio}</Text> : null}
          </View>
        )}

        {/* Posts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Posts</Text>
          <View style={styles.emptyPosts}>
            <Text style={styles.emptyPostsText}>
              No posts yet.
            </Text>
          </View>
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
    paddingHorizontal: layout.screenGutter
  },
  pressed: {
    opacity: layout.pressedOpacity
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
    minHeight: layout.minTouch
  },
  backLabel: {
    ...text.bodyStrong,
    color: palette.sage
  },

  // Profile
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.xxl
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
  loading: {
    marginTop: space.xxl
  },
  statusText: {
    ...text.body,
    color: palette.inkMuted,
    textAlign: "center"
  },
  name: {
    ...text.title,
    color: palette.ink
  },
  subtitle: {
    ...text.caption,
    color: palette.inkMuted,
    marginTop: 2
  },
  details: {
    gap: space.lg,
    marginTop: space.lg
  },
  detail: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radius.md,
    padding: space.md
  },
  detailLabel: {
    ...text.eyebrow,
    color: palette.sage
  },
  detailValue: {
    ...text.body,
    color: palette.ink,
    marginTop: space.xs
  },
  bio: {
    ...text.body,
    color: palette.inkMuted,
    marginTop: space.lg
  },

  // Posts
  section: {
    marginBottom: space.xxl
  },
  sectionTitle: {
    ...text.title,
    color: palette.ink,
    marginBottom: space.md
  },
  emptyPosts: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: space.xl,
    alignItems: "center"
  },
  emptyPostsText: {
    ...text.body,
    color: palette.inkMuted
  }
});
