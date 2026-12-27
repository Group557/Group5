import { useWorkoutDraft } from "@/context/WorkoutDraftProvider";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

export default function Timer() {
  const [seconds, setSeconds] = useState(0);
  const { workoutStartTime } = useWorkoutDraft();

  useEffect(() => {
    let intervalId;

    function calculateTime() {
      let timeDiff = (Date.now() - workoutStartTime) / 1000;
      timeDiff = Math.floor(timeDiff);
      setSeconds(timeDiff);
    }

    if (workoutStartTime !== null) {
      calculateTime();
      intervalId = setInterval(calculateTime, 1000);
    }

    // Cleanup function stops the interval when paused or unmounted
    return () => clearInterval(intervalId);
  }, [workoutStartTime]);

  // Format total seconds into MM:SS
  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <View>
      <Text>{formatTime(seconds)}</Text>
    </View>
  );
}
