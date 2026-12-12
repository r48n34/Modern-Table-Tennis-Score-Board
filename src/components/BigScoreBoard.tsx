import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Container, Grid, Text, Badge, Radio, Group, Space, ActionIcon, Tooltip, Menu, rem, Box, TextInput } from "@mantine/core";
import ScoreDrag, { type ScoreField } from "./ScoreDrag";
import MatchTimer, { type MatchTimerHandle } from "./MatchTimer";
import { EmblaCarouselType } from "embla-carousel";
import { useLocalStorage } from '@mantine/hooks';
import { useTranslation } from 'react-i18next';

import { IconArrowsExchange, IconArrowsExchange2, IconBounceLeft, IconBounceRight, IconCategory, IconChevronLeft, IconChevronRight, IconPingPong, IconPlayerPauseFilled, IconPlayerPlayFilled, IconPlayerTrackNextFilled, IconRepeat, IconServerCog, IconShare, IconSwords, IconTrophy, IconZoomReset } from "@tabler/icons-react";
import winnerClasses from "../style/WinnerBadge.module.css";
import { determineWhoServe, determineWhoWin } from "../utils/tableTennisUtils";
import { ScoreObject } from "../interface/tableTennisInterface";
import ColorToggleBtn from "./common/ColorToggleBtn";
import superjson from 'superjson';
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import GotoRoadMap from "./common/GotoRoadMap";

const playersScoreDefaultValue: ScoreObject = {
    leftPlayerScore: 0,
    leftPlayerMatchScore: 0,

    rightPlayerScore: 0,
    rightPlayerMatchScore: 0,

    whoServeFirst: "left",

    freeText: "",
};

const MENU_ICON_STYLE = { width: rem(14), height: rem(14) };
const ACTION_ICON_STYLE = { width: '70%', height: '70%' };

interface FreeTextInputProps {
    value: string;
    placeholder: string;
    onCommit: (value: string) => void;
}

const FreeTextInput = memo(function FreeTextInput({ value, placeholder, onCommit }: FreeTextInputProps) {
    const [localValue, setLocalValue] = useState(value);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    useEffect(() => {
        return () => {
            if (timeoutRef.current !== null) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const handleChange = (nextValue: string) => {
        setLocalValue(nextValue);
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
            timeoutRef.current = null;
            onCommit(nextValue);
        }, 250);
    };

    const handleBlur = () => {
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
            onCommit(localValue);
        }
    };

    return (
        <TextInput
            placeholder={placeholder}
            value={localValue}
            onChange={(event) => handleChange(event.currentTarget.value)}
            onBlur={handleBlur}
        />
    );
});

interface BigScoreBoardProps {
    showTitle?: boolean;
    showRoadmap?: boolean;
    uid?: string;
    showsColorTheme?: boolean;
}

function BigScoreBoard({ showTitle = true, showRoadmap = true, uid = "", showsColorTheme = true }: BigScoreBoardProps) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const timerRef = useRef<MatchTimerHandle | null>(null);

    // Embla API refs (avoids unnecessary state updates and re-renders)
    const emblaLeftScoreRef = useRef<EmblaCarouselType | null>(null);
    const emblaRightScoreRef = useRef<EmblaCarouselType | null>(null);
    const emblaLeftMatchScoreRef = useRef<EmblaCarouselType | null>(null);
    const emblaRightMatchScoreRef = useRef<EmblaCarouselType | null>(null);

    const setEmblaLeftScore = useCallback((embla: EmblaCarouselType) => {
        emblaLeftScoreRef.current = embla;
    }, []);
    const setEmblaRightScore = useCallback((embla: EmblaCarouselType) => {
        emblaRightScoreRef.current = embla;
    }, []);
    const setEmblaLeftMatchScore = useCallback((embla: EmblaCarouselType) => {
        emblaLeftMatchScoreRef.current = embla;
    }, []);
    const setEmblaRightMatchScore = useCallback((embla: EmblaCarouselType) => {
        emblaRightMatchScoreRef.current = embla;
    }, []);

    // General score
    const [playersScore, setPlayersScore] = useLocalStorage<ScoreObject>({
        key: uid === "" ? 'players-score2-scheme' : 'players-score2-scheme-' + uid,
        defaultValue: playersScoreDefaultValue,
        serialize: superjson.stringify,
        getInitialValueInEffect: false,
        deserialize: (str) => (str === undefined ? playersScoreDefaultValue : superjson.parse(str)),
    });

    // Capture initial scores once so ScoreDrag props stay stable and skip re-renders
    const initialScoresRef = useRef({
        leftPlayerScore: playersScore.leftPlayerScore,
        rightPlayerScore: playersScore.rightPlayerScore,
        leftPlayerMatchScore: playersScore.leftPlayerMatchScore,
        rightPlayerMatchScore: playersScore.rightPlayerMatchScore,
    });

    // Derived values computed directly without extra state/effect cycles
    const isCurrentFirstPlayerServe = determineWhoServe(playersScore) === "left";
    const whoWin = determineWhoWin(playersScore.leftPlayerScore, playersScore.rightPlayerScore);
    const isDeuce = playersScore.leftPlayerScore >= 10 && playersScore.rightPlayerScore >= 10;

    const changeText = useCallback((freeText: string) => {
        setPlayersScore(v => {
            if (v.freeText === freeText) return v;
            return {
                ...v,
                freeText,
            };
        });
    }, [setPlayersScore]);

    const changeScore = useCallback((score: number, player: ScoreField) => {
        setPlayersScore(v => {
            if (v[player] === score) return v;
            return {
                ...v,
                [player]: score,
            };
        });
    }, [setPlayersScore]);

    function initScoreScreen(newLeftScore: number, newRightScore: number) {
        emblaLeftScoreRef.current?.scrollTo(newLeftScore, false);
        emblaRightScoreRef.current?.scrollTo(newRightScore, false);
    }

    function initMatchScoreScreen(newLeftMatchScore: number, newRightMatchScore: number) {
        emblaLeftMatchScoreRef.current?.scrollTo(newLeftMatchScore, false);
        emblaRightMatchScoreRef.current?.scrollTo(newRightMatchScore, false);
    }

    function resetMatchScore() {
        setPlayersScore(v => ({
            ...v,
            leftPlayerMatchScore: 0,
            rightPlayerMatchScore: 0,
        }));

        initMatchScoreScreen(0, 0);
        toast.success(t('toast.matchScoreResetted'));
    }

    function resetGameScore() {
        setPlayersScore(v => ({
            ...v,
            leftPlayerScore: 0,
            rightPlayerScore: 0,
        }));

        toast.success(t('toast.gameScoreResetted'));
        initScoreScreen(0, 0);
    }

    function resetAllScore() {
        setPlayersScore({
            leftPlayerScore: 0,
            rightPlayerScore: 0,
            leftPlayerMatchScore: 0,
            rightPlayerMatchScore: 0,
            whoServeFirst: "left",
            freeText: ""
        });

        toast.success(t('toast.allScoreResetted'));
        initScoreScreen(0, 0);
        initMatchScoreScreen(0, 0);
    }

    function nextMatctStart() {
        // swap match score
        const newLeftMatchScore = playersScore.rightPlayerMatchScore + (whoWin === "Right Win >" ? 1 : 0);
        const newRightMatchScore = playersScore.leftPlayerMatchScore + (whoWin === "< Left Win" ? 1 : 0);

        setPlayersScore(v => ({
            ...v,
            leftPlayerScore: 0,
            rightPlayerScore: 0,
            leftPlayerMatchScore: newLeftMatchScore,
            rightPlayerMatchScore: newRightMatchScore,
            whoServeFirst: v.whoServeFirst === "right" ? "left" : "right"
        }));

        toast.success(t('toast.nextMatch'));
        timerRef.current?.reset();
        initMatchScoreScreen(newLeftMatchScore, newRightMatchScore);
        initScoreScreen(0, 0);
    }

    function swapMatchScore() {
        const newLeftMatchScore = playersScore.rightPlayerMatchScore;
        const newRightMatchScore = playersScore.leftPlayerMatchScore;

        setPlayersScore(v => ({
            ...v,
            leftPlayerMatchScore: newLeftMatchScore,
            rightPlayerMatchScore: newRightMatchScore,
        }));

        toast.success(t('toast.matchScoreSwapped'));
        initMatchScoreScreen(newLeftMatchScore, newRightMatchScore);
    }

    function swapGameScore() {
        const newLeftScore = playersScore.rightPlayerScore;
        const newRightScore = playersScore.leftPlayerScore;

        setPlayersScore(v => ({
            ...v,
            leftPlayerScore: newLeftScore,
            rightPlayerScore: newRightScore,
        }));

        toast.success(t('toast.gameScoreSwapped'));
        initScoreScreen(newLeftScore, newRightScore);
    }

    return (
        <>
            <Container fluid>

                <Group justify="space-between" mt={12}>

                    <Box>
                        {showRoadmap && <GotoRoadMap />}
                    </Box>

                    <Group>
                        <Menu shadow="md" width={200}>
                            <Menu.Target>
                                <Tooltip label="Menu">
                                    <ActionIcon variant="light" aria-label="Menu">
                                        <IconCategory style={ACTION_ICON_STYLE} stroke={1.5} />
                                    </ActionIcon>
                                </Tooltip>
                            </Menu.Target>

                            <Menu.Dropdown>

                                <Menu.Label>
                                    {t('menu.reset')}
                                </Menu.Label>

                                <Menu.Item
                                    leftSection={<IconZoomReset style={MENU_ICON_STYLE} />}
                                    onClick={resetGameScore}
                                >
                                    {t('menu.resetGameScore')}
                                </Menu.Item>

                                <Menu.Item
                                    leftSection={<IconRepeat style={MENU_ICON_STYLE} />}
                                    onClick={resetMatchScore}
                                >
                                    {t('menu.resetMatchScore')}
                                </Menu.Item>

                                <Menu.Item
                                    leftSection={<IconServerCog style={MENU_ICON_STYLE} />}
                                    onClick={resetAllScore}
                                >
                                    {t('menu.resetAllScore')}
                                </Menu.Item>

                                <Menu.Label>
                                    {t('menu.swap')}
                                </Menu.Label>

                                <Menu.Item
                                    leftSection={<IconArrowsExchange style={MENU_ICON_STYLE} />}
                                    onClick={swapMatchScore}
                                >
                                    {t('menu.swapMatchScore')}
                                </Menu.Item>

                                <Menu.Item
                                    leftSection={<IconArrowsExchange2 style={MENU_ICON_STYLE} />}
                                    onClick={swapGameScore}
                                >
                                    {t('menu.swapGameScore')}
                                </Menu.Item>

                                <Menu.Label>
                                    {t('menu.timer')}
                                </Menu.Label>

                                <Menu.Item
                                    leftSection={<IconPlayerPlayFilled style={MENU_ICON_STYLE} />}
                                    onClick={() => {
                                        toast.success(t('toast.timerStarted'));
                                        timerRef.current?.start();
                                    }}
                                >
                                    {t('menu.startTimer')}
                                </Menu.Item>

                                <Menu.Item
                                    leftSection={<IconPlayerPauseFilled style={MENU_ICON_STYLE} />}
                                    onClick={() => {
                                        toast.success(t('toast.timerStopped'));
                                        timerRef.current?.pause();
                                    }}
                                >
                                    {t('menu.pauseTimer')}
                                </Menu.Item>

                                <Menu.Item
                                    leftSection={<IconRepeat style={MENU_ICON_STYLE} />}
                                    onClick={() => {
                                        toast.success(t('toast.timerResetted'));
                                        timerRef.current?.reset();
                                    }}
                                >
                                    {t('menu.resetTimer')}
                                </Menu.Item>

                                <Menu.Label>
                                    {t('menu.mode')}
                                </Menu.Label>

                                <Menu.Item
                                    leftSection={<IconRepeat style={MENU_ICON_STYLE} />}
                                    onClick={() => {
                                        navigate("/multi");
                                    }}
                                >
                                    {t('menu.toMultiMode')}
                                </Menu.Item>

                                <Menu.Item
                                    leftSection={<IconRepeat style={MENU_ICON_STYLE} />}
                                    onClick={() => {
                                        navigate("/");
                                    }}
                                >
                                    {t('menu.toBasicMode')}
                                </Menu.Item>


                                <Menu.Label>
                                    {t('menu.others')}
                                </Menu.Label>

                                <Menu.Item
                                    leftSection={<IconShare style={MENU_ICON_STYLE} />}
                                    onClick={async () => {
                                        await navigator.share({
                                            title: `TT Match Result ${playersScore.freeText ? "[" + playersScore.freeText + "]" : ""}` +
                                                `(Match: ${playersScore.leftPlayerMatchScore} - ${playersScore.rightPlayerMatchScore}) ` +
                                                `(Score: ${playersScore.leftPlayerScore} - ${playersScore.rightPlayerScore}) `,
                                            text: "*Match Result*\n" +
                                                `${playersScore.leftPlayerMatchScore} - ${playersScore.rightPlayerMatchScore}\n` +
                                                `Curretn Score \n` +
                                                `${playersScore.leftPlayerScore} - ${playersScore.rightPlayerScore}\n`,
                                            url: window.location.href,
                                        });
                                    }}
                                >
                                    {t('menu.shareResult')}
                                </Menu.Item>

                            </Menu.Dropdown>
                        </Menu>
                        {showsColorTheme && <ColorToggleBtn />}
                    </Group>
                </Group>

                {showTitle && (
                    <>
                        <Text ta="center" fz={48} fw={300} mt={6}>
                            {t('app.title')}
                        </Text>
                        <Text ta="center" fz={14} fw={300} c="dimmed" mt={-8}>
                            {t('app.subtitle')}
                        </Text>
                    </>
                )}


                <Group justify="center" mt={16}>
                    <Tooltip label={t('game.startNextMatch')}>
                        <ActionIcon
                            variant="light"
                            aria-label="Start Next Match"
                            onClick={nextMatctStart}
                            disabled={whoWin === ""}
                        >
                            <IconPlayerTrackNextFilled style={ACTION_ICON_STYLE} stroke={1.5} />
                        </ActionIcon>
                    </Tooltip>
                </Group>

                <Group justify="center" mt={12}>
                    <FreeTextInput
                        placeholder={t('game.freeText')}
                        value={playersScore.freeText || ""}
                        onCommit={changeText}
                    />
                </Group>

                <Radio.Group
                    mt={16}
                    value={playersScore.whoServeFirst}
                    onChange={(v: string) => setPlayersScore(prev => ({
                        ...prev,
                        whoServeFirst: v as "left" | "right"
                    }))}
                    withAsterisk
                >
                    <Group justify="space-between">
                        <Radio value="left" label={<><IconPingPong size={18} /> {t('game.firstServe')} </>} />
                        <Radio value="right" label={<><IconPingPong size={18} /> {t('game.firstServe')} </>} />
                    </Group>
                </Radio.Group>

                <Grid mt={16}>
                    <Grid.Col span={{ base: 6, md: 5, lg: 5 }} order={{ base: 2, md: 1, lg: 1 }}>
                        <Box
                            className={
                                whoWin === "< Left Win"
                                    ? `${winnerClasses.scoreCardSlot} ${winnerClasses.winnerCard}`
                                    : winnerClasses.scoreCardSlot
                            }
                        >
                            <ScoreDrag
                                initialSlide={initialScoresRef.current.leftPlayerScore}
                                changeScore={changeScore}
                                player="leftPlayerScore"
                                setEmbla={setEmblaLeftScore}
                            />
                        </Box>
                        {isCurrentFirstPlayerServe
                            && (
                                <Badge color="blue" size="lg" mt={2} tt="none">
                                    <IconBounceLeft size={12} /> {t('game.serve')}
                                </Badge>
                            )
                        }
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 2, lg: 2 }} order={{ base: 1, md: 2, lg: 2 }}>
                        <Grid>
                            <Grid.Col span={{ base: 3, md: 6, lg: 6 }} offset={{ base: 3, md: 0, lg: 0 }}>
                                <ScoreDrag
                                    initialSlide={initialScoresRef.current.leftPlayerMatchScore}
                                    player="leftPlayerMatchScore"
                                    changeScore={changeScore}
                                    height={230}
                                    fontSize={4}
                                    setEmbla={setEmblaLeftMatchScore}
                                />
                            </Grid.Col>

                            <Grid.Col span={{ base: 3, md: 6, lg: 6 }}>
                                <ScoreDrag
                                    initialSlide={initialScoresRef.current.rightPlayerMatchScore}
                                    player="rightPlayerMatchScore"
                                    changeScore={changeScore}
                                    height={230}
                                    fontSize={4}
                                    setEmbla={setEmblaRightMatchScore}
                                />
                            </Grid.Col>

                        </Grid>

                        {isDeuce && (
                            <Text ta="center" fz={32} fw={300}>
                                <IconSwords /> {t('game.deuce')}
                            </Text>
                        )}

                        <MatchTimer ref={timerRef} hasWinner={whoWin !== ""} />

                        {whoWin !== "" && (
                            <Box className={winnerClasses.wrapper}>
                                <Box
                                    key={whoWin}
                                    className={winnerClasses.badge}
                                    role="status"
                                    aria-live="polite"
                                >
                                    {whoWin === "< Left Win" && (
                                        <IconChevronLeft size={16} stroke={2.4} className={winnerClasses.arrowLeft} />
                                    )}
                                    <IconTrophy size={16} stroke={2} className={winnerClasses.trophy} />
                                    <span>
                                        {whoWin === "< Left Win" ? t('game.leftWin') : t('game.rightWin')}
                                    </span>
                                    {whoWin === "Right Win >" && (
                                        <IconChevronRight size={16} stroke={2.4} className={winnerClasses.arrowRight} />
                                    )}
                                </Box>
                            </Box>
                        )}

                    </Grid.Col>

                    <Grid.Col span={{ base: 6, md: 5, lg: 5 }} order={{ base: 3, md: 3, lg: 3 }}>
                        <Box
                            className={
                                whoWin === "Right Win >"
                                    ? `${winnerClasses.scoreCardSlot} ${winnerClasses.winnerCard}`
                                    : winnerClasses.scoreCardSlot
                            }
                        >
                            <ScoreDrag
                                initialSlide={initialScoresRef.current.rightPlayerScore}
                                changeScore={changeScore}
                                player="rightPlayerScore"
                                setEmbla={setEmblaRightScore}
                            />
                        </Box>
                        {!isCurrentFirstPlayerServe
                            && (
                                <Group justify="flex-end">
                                    <Badge color="blue" size="lg" mt={2} tt="none">
                                        <IconBounceRight size={12} /> {t('game.serve')}
                                    </Badge>
                                </Group>
                            )
                        }
                    </Grid.Col>
                </Grid>
            </Container>

            <Space h="md" />
        </>
    );
}

export default BigScoreBoard;
