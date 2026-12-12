import { memo, useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { Text } from "@mantine/core";
import { useStopwatch } from "react-timer-hook";

export interface MatchTimerHandle {
    start: () => void;
    pause: () => void;
    reset: () => void;
}

interface MatchTimerProps {
    hasWinner: boolean;
    ref?: Ref<MatchTimerHandle>;
}

const MatchTimer = memo(function MatchTimer({ hasWinner, ref }: MatchTimerProps) {
    const {
        seconds,
        minutes,
        start,
        isRunning,
        pause,
        reset,
    } = useStopwatch({ autoStart: true });

    const controlsRef = useRef({ start, pause, isRunning });
    controlsRef.current = { start, pause, isRunning };

    useImperativeHandle(ref, () => ({
        start,
        pause,
        reset,
    }), [start, pause, reset]);

    useEffect(() => {
        if (hasWinner) {
            controlsRef.current.pause();
        } else if (!controlsRef.current.isRunning) {
            controlsRef.current.start();
        }
    }, [hasWinner]);

    return (
        <Text ta="center" fz={22} c="dimmed" mt={2}>
            {minutes >= 10 ? minutes : "0" + minutes}:{seconds >= 10 ? seconds : "0" + seconds}
        </Text>
    );
});

export default MatchTimer;
