import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BrandLabel } from "@/components/ui/ScreenHeader";
import { globalStyles } from "@/constants/globalStyles";
import { palette } from "@/constants/theme";
import { useAuth } from "@/context/AuthProvider";
import { useFirstName } from "@/hooks/useFirstName";
import { getWorkoutDays } from "@/services/checkins";
import { supabase } from "../../../../../utils/supabase";

type WeekDay = {
  key: string;
  label: string;
  done: boolean;
  current: boolean;
};

type CalendarSlot = {
  key: string;
  day: number;
  visited: boolean;
  today: boolean;
} | null;

/** Local calendar day key. Avoid toISOString(): it converts to UTC. */
function dayKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Monday of the week containing `date`, at local midnight. */
function mondayOf(date: Date) {
  const monday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const daysSinceMonday = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - daysSinceMonday);
  return monday;
}

/** Consecutive check-in days ending today, or yesterday if today isn't in yet. */
function currentStreak(days: Set<string>, today: Date) {
  const cursor = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Parse a local YYYY-MM-DD key back into a local Date. */
function dateFromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Monday-based week key for a date, e.g. "2026-11-16". */
function weekKeyFor(date: Date) {
  return dayKey(mondayOf(date));
}

/** Consecutive weeks with a check-in, plus the best run on record. */
function weekStreaks(days: string[], today: Date) {
  const weeks = new Set(
    days.map((key) => weekKeyFor(dateFromKey(key)))
  );

  // If this week isn't checked in yet, count back from last week,
  // the same way the daily streak handles an unlogged today.
  const cursor = mondayOf(today);
  if (!weeks.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 7);
  }
  let current = 0;
  while (weeks.has(dayKey(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 7);
  }

  let best = 0;
  let run = 0;
  let previous: Date | null = null;
  for (const key of [...weeks].sort()) {
    let isNextWeek = false;
    if (previous) {
      const expected = new Date(
        previous.getFullYear(),
        previous.getMonth(),
        previous.getDate() + 7
      );
      isNextWeek = dayKey(expected) === key;
    }
    run = isNextWeek ? run + 1 : 1;
    best = Math.max(best, run);
    previous = dateFromKey(key);
  }

  return { current, best };
}

/** The seven bubbles in the weekly strip at the top, Monday to Sunday. */
function weekDaysFor(
  days: Set<string>,
  today: Date,
  todayKey: string
): WeekDay[] {
  const monday = mondayOf(today);

  return ["M", "T", "W", "T", "F", "S", "S"].map(
    (label, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      const key = dayKey(date);

      return {
        key,
        label,
        done: days.has(key),
        current: key === todayKey && !days.has(key)
      };
    }
  );
}

/** How many empty cells before the 1st, with Monday as column 0. */
function monthLeadingBlanks(monthDate: Date) {
  const first = new Date(
    monthDate.getFullYear(),
    monthDate.getMonth(),
    1
  );
  const monday = mondayOf(first);
  const daysSinceMonday = Math.round(
    (first.getTime() - monday.getTime()) / 86_400_000
  );
  return ((daysSinceMonday % 7) + 7) % 7;
}

/** Numbered bubbles for every day of a month, Monday first. */
function calendarSlots(
  days: Set<string>,
  monthDate: Date
): CalendarSlot[] {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = monthLeadingBlanks(monthDate);
  const todayKey = dayKey(monthDate);

  const slots: CalendarSlot[] = Array.from(
    { length: leadingBlanks },
    () => null
  );

  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;

    slots.push({
      key,
      day,
      visited: days.has(key),
      today: key === todayKey
    });
  }

  return slots;
}

/** Split the flat slots into fixed rows of seven (Monday to Sunday). */
function chunkWeeks(slots: CalendarSlot[]): CalendarSlot[][] {
  const weeks: CalendarSlot[][] = [];
  for (let index = 0; index < slots.length; index += 7) {
    weeks.push(slots.slice(index, index + 7));
  }
  return weeks;
}

export default function HomeScreen() {
  const [message, setMessage] = useState("");
  const firstName = useFirstName();
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const [checkInDays, setCheckInDays] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!session?.user.id) return;
      let cancelled = false;

      (async () => {
        try {
          const days = await getWorkoutDays(session.user.id);
          if (!cancelled) setCheckInDays(days);
        } catch (error) {
          console.warn("Could not load workout days:", error);
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [session])
  );

  const today = new Date();
  const todayKey = dayKey(today);
  const checkedDays = new Set(checkInDays);
  const weekDays = weekDaysFor(checkedDays, today, todayKey);
  const streak = currentStreak(checkedDays, today);
  const weekStreak = weekStreaks(checkInDays, today);

  const monthPrefix = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-`;
  const visitedThisMonth = checkInDays.filter((day) =>
    day.startsWith(monthPrefix)
  ).length;
  const monthLabel = today.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric"
  });
  const calendar = chunkWeeks(
    calendarSlots(checkedDays, today)
  );
  const leadingBlanks = monthLeadingBlanks(today);
  const weeksSoFar = Math.ceil(
    (today.getDate() + leadingBlanks) / 7
  );
  const avgDaysPerWeek = (
    visitedThisMonth / weeksSoFar
  ).toFixed(1);
  const yearPrefix = `${today.getFullYear()}-`;
  const visitedThisYear = checkInDays.filter((day) =>
    day.startsWith(yearPrefix)
  ).length;

  // Same format as the rec center, e.g. "Monday, Nov 16".
  const todayLabel = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric"
  });

  async function handleLogout() {
    // TODO: Clear the previous message.
    setMessage("");

    try {
      // TODO: Await supabase.auth.signOut({ scope: "local" }).
      const { error } = await supabase.auth.signOut({
        scope: "local"
      });
      // Destructure "error" from the result.
      if (error) {
        setMessage(error.message);
      }
      // TODO: If there is an error, display its message.
    } catch {
      // TODO: Display "Unable to log out. Please try again."
      setMessage("Unable to log out. Please try again");
    }
  }
  return (
    <ScrollView
      style={globalStyles.screen}
      contentContainerStyle={globalStyles.screenContent}>
      <View style={[styles.header, { marginTop: insets.top }]}>
        <BrandLabel />
        <Text style={globalStyles.eyebrow}>{todayLabel}</Text>
        <View style={styles.titleRow}>
          <Text
            style={[globalStyles.pageTitle, styles.titleText]}
            accessibilityRole="header">
            {firstName ? `Hi ${firstName}!` : "Hi there!"}
          </Text>
          <View style={styles.bestStreakBadge}>
            <View style={styles.bestStreakRow}>
              <View style={styles.flameIconWrap}>
                <MaterialCommunityIcons name="fire" size={26} color={palette.gold} />
                <View style={styles.flameInnerMask} />
              </View>
              <Text style={styles.bestStreakNumber}>{weekStreak.best}</Text>
            </View>
            <Text style={styles.bestStreakLabel}>BEST STREAK</Text>
          </View>
        </View>
      </View>

      {/* Weekly streak tracker */}
      <View style={styles.streakBox}>
        <View style={styles.streakInfo}>
          <View>
            <Text style={styles.streakNumber}>{streak}</Text>
            <Text style={styles.streakLabel}>DAY STREAK</Text>
            <Text style={styles.streakLabel}>THIS WEEK</Text>
          </View>
        </View>

        <View style={styles.daysRow}>
          {weekDays.map((day) => (
            <View style={styles.dayColumn} key={day.key}>
              <View
                style={[
                  styles.dayCircle,
                  day.done && styles.completedDay,
                  day.current && styles.currentDay
                ]}>
                <Text
                  style={
                    day.done
                      ? styles.check
                      : day.current
                        ? styles.currentDot
                        : styles.futureDot
                  }>
                  {day.done ? "✓" : "•"}
                </Text>
              </View>
              <Text style={styles.dayLabel}>{day.label}</Text>
            </View>
          ))}
        </View>
      </View>


      {/* Upcoming bookings */}
      <View style={styles.largeBox}>
        <Text style={styles.cardTitle}>
          My Upcoming Bookings
        </Text>
        <Text style={styles.cardSubtitle}>
          Your scheduled workouts will appear here.
        </Text>
      </View>

      {/* Notifications */}
      <View style={styles.largeBox}>
        <Text style={styles.cardTitle}>Notifications</Text>
        <Text style={styles.cardSubtitle}>
          Updates and reminders will appear here.
        </Text>
      </View>


      {/* Month calendar at the bottom */}
      <View style={styles.calendarBox}>
        <View style={styles.calendarContent}>
          <View style={styles.calendarHeader}>
            <Text style={styles.monthTitle}>{monthLabel}</Text>
          </View>

          <View style={styles.calendarBody}>
            <View style={styles.calendarMain}>
              <View style={styles.weekdayRow}>
                {["M", "T", "W", "T", "F", "S", "S"].map(
                  (label, index) => (
                    <Text
                      style={styles.weekdayLabel}
                      key={`weekday-${index}`}>
                      {label}
                    </Text>
                  )
                )}
              </View>

              <View style={styles.calendarGrid}>
                {calendar.map((week, weekIndex) => (
                  <View
                    style={styles.calendarWeek}
                    key={`week-${weekIndex}`}>
                    {week.map((slot, dayIndex) =>
                      slot === null ? (
                        <View
                          style={styles.calendarSlot}
                          key={`blank-${weekIndex}-${dayIndex}`}
                        />
                      ) : (
                        <View
                          key={slot.key}
                          style={[
                            styles.calendarBubble,
                            slot.visited &&
                              styles.bubbleVisited,
                            slot.today &&
                              !slot.visited &&
                              styles.bubbleToday
                          ]}>
                          <Text
                            style={[
                              styles.bubbleText,
                              slot.visited &&
                                styles.bubbleTextVisited
                            ]}>
                            {slot.day}
                          </Text>
                        </View>
                      )
                    )}
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.calendarStats}>
              <View style={styles.monthCount}>
                <Text style={styles.monthCountNumber}>
                  {visitedThisMonth}
                </Text>
                <Text style={styles.monthCountLabel}>
                  DAYS VISITED
                </Text>
              </View>
              <View style={styles.monthCount}>
                <Text style={styles.monthCountNumber}>
                  {avgDaysPerWeek}
                </Text>
                <Text style={styles.monthCountLabel}>
                  AVG DAYS PER WEEK
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>DAYS THIS YEAR</Text>
        <Text style={styles.totalNumber}>
          {visitedThisYear}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={handleLogout}
        style={({ pressed }) => [
          globalStyles.secondaryButton,
          styles.logoutButton,
          pressed && globalStyles.pressed
        ]}>
        <Text style={globalStyles.secondaryButtonText}>
          Logout
        </Text>
      </Pressable>

      {message ? (
        <Text
          accessibilityRole="alert"
          style={globalStyles.errorText}>
          {message}
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 22
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  titleText: {
    flex: 1
  },
  bestStreakBadge: {
    alignItems: "center"
  },
  bestStreakRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  bestStreakNumber: {
    color: palette.inkMuted,
    fontSize: 22,
    fontWeight: "800"
  },
  bestStreakLabel: {
    color: palette.inkMuted,
    fontSize: 10,
    fontWeight: "800",
    marginTop: 2
  },
  flameIconWrap: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "flex-end"
  },
  flameInnerMask: {
    position: "absolute",
    bottom: 4,
    width: 5,
    height: 6,
    borderRadius: 3,
    backgroundColor: palette.gold
  },
  streakBox: {
    backgroundColor: palette.chrome,
    borderRadius: 5,
    padding: 16,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center"
  },
  streakInfo: {
    flexDirection: "row",
    alignItems: "center",
    width: 135
  },
  streakNumber: {
    color: palette.inkMuted,
    fontSize: 26,
    fontWeight: "800",
    lineHeight: 28
  },
  streakLabel: {
    color: palette.inkMuted,
    fontSize: 11,
    fontWeight: "800"
  },
  daysRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  dayColumn: {
    alignItems: "center"
  },
  dayCircle: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: palette.surfaceSage,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6
  },
  completedDay: {
    backgroundColor: palette.mint
  },
  currentDay: {
    backgroundColor: palette.canvas,
    borderWidth: 2,
    borderColor: palette.sage
  },
  check: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  currentDot: {
    color: palette.ink,
    fontSize: 22
  },
  futureDot: {
    color: palette.inkMuted,
    fontSize: 18
  },
  dayLabel: {
    color: palette.inkMuted,
    fontSize: 11,
    fontWeight: "700"
  },

  weekStreakBox: {
    backgroundColor: palette.surface,
    borderRadius: 5,
    padding: 16,
    marginBottom: 28,
    flexDirection: "row"
  },
  weekStreakStat: {
    flex: 1,
    alignItems: "center"
  },
  weekStreakNumber: {
    color: palette.forest,
    fontSize: 24,
    fontWeight: "800"
  },
  weekStreakLabel: {
    color: palette.inkMuted,
    fontSize: 10,
    fontWeight: "800"
  },

  checkInButton: {
    marginTop: 20
  },
  buttonDisabled: {
    opacity: 0.5
  },
  totalBox: {
    backgroundColor: palette.surface,
    borderRadius: 5,
    padding: 16,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  totalLabel: {
    color: palette.inkMuted,
    fontSize: 12,
    fontWeight: "800"
  },
  totalNumber: {
    color: palette.forest,
    fontSize: 24,
    fontWeight: "800"
  },

  calendarBox: {
    backgroundColor: palette.chrome,
    borderRadius: 5,
    paddingVertical: 16,
    paddingHorizontal: 12,
    marginTop: 20
  },
  calendarContent: {
    width: 342,
    alignSelf: "center"
  },
  calendarHeader: {
    width: 254,
    alignItems: "center"
  },
  calendarBody: {
    flexDirection: "row",
    alignItems: "stretch",
    marginTop: 16,
    gap: 28
  },
  calendarMain: {
    width: 254,
    flexShrink: 0
  },
  calendarStats: {
    width: 60,
    alignItems: "flex-end",
    justifyContent: "flex-start",
    paddingTop: 20,
    gap: 18
  },
  monthTitle: {
    color: palette.ink,
    fontSize: 16,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  monthCount: {
    alignItems: "flex-end"
  },
  monthCountNumber: {
    color: palette.forest,
    fontSize: 26,
    fontWeight: "800",
    lineHeight: 28
  },
  monthCountLabel: {
    color: palette.inkMuted,
    fontSize: 9,
    fontWeight: "800",
    textAlign: "right",
    lineHeight: 12,
    marginTop: 4
  },
  weekdayRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 5,
    marginBottom: 6
  },
  weekdayLabel: {
    width: 32,
    flexShrink: 0,
    textAlign: "center",
    color: palette.inkMuted,
    fontSize: 11,
    fontWeight: "800"
  },
  calendarGrid: {
    gap: 5
  },
  calendarWeek: {
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 5
  },
  calendarSlot: {
    width: 32,
    height: 32,
    flexShrink: 0
  },
  calendarBubble: {
    width: 32,
    height: 32,
    flexShrink: 0,
    borderRadius: 16,
    backgroundColor: palette.surfaceSage,
    justifyContent: "center",
    alignItems: "center"
  },
  bubbleVisited: {
    backgroundColor: palette.mint
  },
  bubbleToday: {
    backgroundColor: palette.canvas,
    borderWidth: 2,
    borderColor: palette.sage
  },
  bubbleText: {
    color: palette.inkMuted,
    fontSize: 12,
    fontWeight: "700"
  },
  bubbleTextVisited: {
    color: palette.ink,
    fontWeight: "800"
  },

  logoutButton: {
    marginTop: 20
  },

  largeBox: {
    height: 156,
    backgroundColor: palette.sage,
    borderRadius: 5,
    padding: 18,
    marginBottom: 20
  },
  cardTitle: {
    color: palette.onDark,
    fontSize: 16,
    fontWeight: "700"
  },
  cardSubtitle: {
    color: palette.onDarkMuted,
    fontSize: 13,
    marginTop: 8
  }
});
