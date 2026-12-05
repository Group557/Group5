import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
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
  getBuddyProfile,
  saveMyBuddyCard
} from "@/utils/buddyProfile";
import { supabase } from "../../../../../utils/supabase";

const PHOTO_ASPECT_RATIO = 500 / 530;
const PILL_HEIGHT = 36;
const PILL_HIT_SLOP = (layout.minTouch - PILL_HEIGHT) / 2;



type EditableDetailProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: TextInputProps["keyboardType"];
  maxLength?: number;
};

function EditableDetail({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType,
  maxLength
}: EditableDetailProps) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.inkMuted}
        multiline={multiline}
        keyboardType={keyboardType}
        maxLength={maxLength}
        style={[
          styles.detailInput,
          multiline && styles.detailInputMultiline
        ]}
        accessibilityLabel={label}
      />
    </View>
  );
}



type LinkedDetailProps = {
  label: string;
  value: string;
  hint: string;
  onPress: () => void;
};

function LinkedDetail({ label, value, hint, onPress }: LinkedDetailProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.detail, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      accessibilityHint={hint}>
      <View style={styles.linkedRow}>
        <View style={styles.flex}>
          <Text style={styles.detailLabel}>{label}</Text>
          <Text style={styles.detailValue}>{value}</Text>
        </View>
        <Icon
          name={{
            ios: "chevron.right",
            android: "chevron_right",
            web: "chevron_right"
          }}
          size={14}
          color={palette.sage}
        />
      </View>
    </Pressable>
  );
}


export default function BuddyMyProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useAuth();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [majorAndYear, setMajorAndYear] = useState("");
  const [workoutStyle, setWorkoutStyle] = useState("");
  const [bio, setBio] = useState("");

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [gymGoals, setGymGoals] = useState<string[]>([]);
  const [schedule, setSchedule] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useFocusEffect(
    useCallback(() => {
      if (!session) return;
      setLoading(true);
      setMessage("");
      getBuddyProfile(supabase, session.user.id)
        .then((me) => {
          if (!me) return;
          setName([me.firstName, me.lastName].filter(Boolean).join(" "));
          setAge(me.age === null ? "" : String(me.age));
          setMajorAndYear(me.majorYear ?? "");
          setWorkoutStyle(me.workoutStyle ?? "");
          setBio(me.bio ?? "");
          setPhotoUrl(me.profileUrl);
          setGymGoals(me.goals);
          setSchedule(me.availability);
        })
        .catch((err) => {
          console.error("getBuddyProfile failed:", err);
          setMessage("Couldn't load your profile. Please try again.");
        })
        .finally(() => setLoading(false));
    }, [session])
  );

  const handleChangePhotoPress = () => {
    router.push("/profile");
  };

  const handleEditFiltersPress = () => {
    router.push("/buddy-finder/buddy-filters");
  };

  const handleSavePress = async () => {
    if (!session || saving) return;
    setSaving(true);
    setMessage("");
    const result = await saveMyBuddyCard(supabase, session.user.id, {
      name,
      age,
      majorYear: majorAndYear,
      workoutStyle,
      bio
    });
    setSaving(false);

    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    router.back();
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
          <Text
            style={styles.title}
            numberOfLines={1}
            accessibilityRole="header">
            My Profile
          </Text>
          <Pressable
            onPress={handleSavePress}
            disabled={saving || loading}
            hitSlop={PILL_HIT_SLOP}
            style={({ pressed }) => [
              styles.pill,
              (pressed || saving || loading) && styles.pressed
            ]}
            accessibilityRole="button"
            accessibilityLabel="Save profile">
            <Text style={styles.pillText}>
              {saving ? "Saving..." : "Save"}
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator style={styles.loading} color={palette.forest} />
        ) : (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[
              styles.content,
              { paddingBottom: insets.bottom + space.xxl }
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {message ? (
              <Text style={styles.message}>{message}</Text>
            ) : null}

            {/* Profile card */}
            <View style={styles.card}>
              <Pressable
                onPress={handleChangePhotoPress}
                style={({ pressed }) => [
                  styles.photo,
                  pressed && styles.pressed
                ]}
                accessibilityRole="button"
                accessibilityLabel="Change photo"
                accessibilityHint="Opens your profile, where your photo is changed">
                {photoUrl ? (
                  <Image
                    source={{ uri: photoUrl }}
                    style={styles.photoImage}
                    resizeMode="cover"
                    accessibilityLabel="Your photo"
                  />
                ) : (
                  <>
                    <Icon
                      name={{
                        ios: "camera",
                        android: "photo_camera",
                        web: "photo_camera"
                      }}
                      size={24}
                      color={palette.sage}
                    />
                    <Text style={styles.photoText}>
                      Tap to add a photo
                    </Text>
                  </>
                )}
              </Pressable>

              <View style={styles.nameRow}>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="First and last name"
                  placeholderTextColor={palette.inkMuted}
                  autoCapitalize="words"
                  style={[styles.nameInput, styles.flex]}
                  accessibilityLabel="Name"
                />
                <TextInput
                  value={age}
                  onChangeText={(value) => setAge(value.replace(/\D/g, ""))}
                  placeholder="Age"
                  placeholderTextColor={palette.inkMuted}
                  keyboardType="number-pad"
                  maxLength={2}
                  style={[styles.nameInput, styles.ageInput]}
                  accessibilityLabel="Age"
                />
              </View>
              <TextInput
                value={majorAndYear}
                onChangeText={setMajorAndYear}
                placeholder="Major and year"
                placeholderTextColor={palette.inkMuted}
                autoCapitalize="words"
                maxLength={80}
                style={styles.subtitleInput}
                accessibilityLabel="Major and year"
              />

              <View style={styles.details}>
                <LinkedDetail
                  label="Gym goals"
                  value={gymGoals.length > 0 ? gymGoals.join(", ") : "Add in Filters"}
                  hint="Opens Filters, where your goals are set"
                  onPress={handleEditFiltersPress}
                />
                <EditableDetail
                  label="Workout style"
                  value={workoutStyle}
                  onChangeText={setWorkoutStyle}
                  placeholder="Edit"
                  multiline
                  maxLength={300}
                />
                <LinkedDetail
                  label="Schedule"
                  value={schedule.length > 0 ? schedule.join(", ") : "Add in Filters"}
                  hint="Opens Filters, where your schedule is set"
                  onPress={handleEditFiltersPress}
                />
                <EditableDetail
                  label="Bio"
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Edit"
                  multiline
                  maxLength={500}
                />
              </View>
            </View>
          </ScrollView>
        )}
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
  content: {
    paddingHorizontal: layout.screenGutter,
    paddingTop: space.sm
  },
  pressed: {
    opacity: layout.pressedOpacity
  },
  loading: {
    marginTop: space.xxl
  },
  message: {
    ...text.caption,
    color: "#B42318",
    textAlign: "center",
    marginBottom: space.sm
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  pill: {
    minWidth: 64,
    height: PILL_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    backgroundColor: palette.forest
  },
  pillText: {
    ...text.label,
    color: palette.onDark
  },

  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: space.lg
  },
  photo: {
    width: "100%",
    aspectRatio: PHOTO_ASPECT_RATIO,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    marginBottom: space.lg,
    overflow: "hidden"
  },
  photoImage: {
    width: "100%",
    height: "100%"
  },
  photoText: {
    ...text.caption,
    color: palette.inkMuted
  },
  nameRow: {
    flexDirection: "row",
    gap: space.sm
  },
  nameInput: {
    ...text.title,
    color: palette.ink,
    minHeight: layout.minTouch
  },
  ageInput: {
    width: 64,
    textAlign: "center"
  },
  subtitleInput: {
    ...text.caption,
    color: palette.ink,
    minHeight: layout.minTouch
  },
  details: {
    gap: space.sm,
    marginTop: space.md
  },
  detail: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.xs
  },
  detailLabel: {
    ...text.eyebrow,
    color: palette.sage
  },
  detailValue: {
    ...text.caption,
    color: palette.ink,
    marginTop: 2,
    paddingVertical: 2
  },
  detailInput: {
    ...text.caption,
    color: palette.ink,
    marginTop: 2,
    paddingVertical: 2
  },
  detailInputMultiline: {
    textAlignVertical: "top"
  },
  linkedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm
  }
});
