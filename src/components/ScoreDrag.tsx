import { Carousel } from '@mantine/carousel';
import { Box, Card, Text, Stack } from '@mantine/core';
import { EmblaCarouselType } from 'embla-carousel';
import { memo, useCallback, useMemo, useRef } from 'react';

export type ScoreField =
    | "leftPlayerScore"
    | "leftPlayerMatchScore"
    | "rightPlayerScore"
    | "rightPlayerMatchScore";

type ScoreDragProps = {
    changeScore?: (score: number, player: ScoreField) => void;
    maxScore?: number;
    height?: number;
    initialSlide: number;
    fontSize?: number;
    player: ScoreField;
    setEmbla?: (embla: EmblaCarouselType) => void;
};

const EMBLA_OPTIONS = { align: 'end' } as const;
const FULL_SIZE_STYLE = { height: "100%", width: "100%", minHeight: "100%" } as const;
const NOOP = () => { };

const ScoreDrag = memo(function ScoreDrag({
    changeScore,
    player,
    maxScore = 50,
    height = 350,
    initialSlide = 0,
    fontSize = 9,
    setEmbla,
}: ScoreDragProps) {
    const initialSlideScore = useRef(initialSlide).current;

    const handleSlideChange = useCallback((slide: number) => {
        changeScore?.(slide, player);
    }, [changeScore, player]);

    const slides = useMemo(() => (
        Array.from({ length: maxScore }, (_, v) => (
            <Carousel.Slide key={v} style={FULL_SIZE_STYLE}>
                <Card shadow="sm" padding="md" radius="md" withBorder style={FULL_SIZE_STYLE}>
                    <Stack align="center" justify='center' h={"100%"}>
                        <Text fz={fontSize + "vw"}>
                            {v}
                        </Text>
                    </Stack>
                </Card>
            </Carousel.Slide>
        ))
    ), [maxScore, fontSize]);

    return (
        <Box w={"100%"} p={4}>
            <Carousel
                emblaOptions={EMBLA_OPTIONS}
                initialSlide={initialSlideScore}
                slideGap="md"
                includeGapInSize={false}
                getEmblaApi={setEmbla ?? NOOP}
                orientation="vertical"
                height={height}
                withControls={false}
                onSlideChange={handleSlideChange}
            >
                {slides}
            </Carousel>
        </Box>
    );
});

export default ScoreDrag;
