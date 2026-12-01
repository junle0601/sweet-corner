import { useEffect, useMemo, useState } from "react";
import SecretVideo from "./SecretVideo";
import type { WheelSegment } from "../types";
import './BirthdayWheel.css';

const SPIN_MS = 5500;
const MIN_TURNS = 5;
const MAX_TURNS = 7;

// 4 colors cycled. With 7 slices the last one (index 6 -> colour 2) never matches
// the first (color 0), so no 2 neighbours share a colour where the 
// wheel wraps around. If you change the slice count, eyeball that seam.
const SLICE_COLORS = [
  { bg: '#e8637f', fg: '#ffffff' },
  { bg: '#fbe3e7', fg: '#8a2c42' },
  { bg: '#d84a68', fg: '#ffffff' },
  { bg: '#f6c9d1', fg: '#8a2c42' },
];

type Phase = 'idle' | 'spinning' | 'confirm' | 'revealed';

interface BirthdayWheelProps {
    // the 7 ages and gifts
    segments: WheelSegment[];
    // Ages whose gift has already neen opened. Owned by the parent so it survives closing the dialog.
    openedAges: number[];
    // a callback that records an opened age in the parent
    onOpenAge: (age: number) => void;
}

export default function BirthdayWheel({ segments, openedAges, onOpenAge }: BirthdayWheelProps) {
    const [rotation, setRotation] = useState(0); //total degrees turned so far, only ever grows
    const [phase, setPhase] = useState<Phase>('idle');
    const [activeIndex, setActiveIndex] = useState<number | null>(null);

    const count = segments.length;
    const sliceDeg = count > 0 ? 360 / count : 360;
    
    const gradient = useMemo(() => {
        const stops = segments.map((_, i) => {
            const { bg } = SLICE_COLORS[i % SLICE_COLORS.length];
            return `${bg} ${i * sliceDeg}deg ${(i + 1) * sliceDeg}deg`;
        });
        return `conic-gradient(${stops.join(', ')})`;
    }, [segments, sliceDeg]);

    //Slices she hasn't opened yet - the only ones a spin can land on.
    // flatMap(...) map each element to a new value and then flattens the result by one level.
    const remaining = segments.flatMap((s, i) => (openedAges.includes(s.age) ? [] : [i]));

    const finishSpin = () => setPhase((p) => (p === 'spinning' ? 'confirm' : p));

    // transitioned is the accurate signal, but it can be skipped (e.g. the tab
    // was in the background), so a timer backs it up. finishSpin is idempotent.
    useEffect(() => {
        if (phase !== 'spinning') return;
        const timer = setTimeout(finishSpin, SPIN_MS + 500);
        return () => clearTimeout(timer);
    }, [phase]);
    
    if (count === 0) return null;

    const spin = () => {
        if (phase !== 'idle' || remaining.length === 0) return;

        const target = remaining[Math.floor(Math.random() * remaining.length)];
        // Land somewhere inside the slice, not always dead centre, but well clear of the edges.
        // Shift the normal 0 - 1 random decimal range down to -0.5 to +0.5, this means the jitter can push the wheel either slightly backward or slightly forward
        // * sliceDeg : scales this value to the size of a single slice, meaning the raw range is now half a slice backward to half a slice forward.
        // * 0.7 : safety buffer, guarantees the random var will never accidentally push the pointer over the line into a neighbouring slice.
        const jitter = (Math.random() - 0.5) * sliceDeg * 0.7;
        // (target + 0.5): takes chosen winning index (target) and adds 0.5 to find the exact physical center of the slice.
        // * sliceDeg : Converts that index position into actual degrees on the circle.
        // + jitter : Shift the center point slightly left or right using the calculated var.
        const targetAngle = (target + 0.5) * sliceDeg + jitter;

        //Rotating the disc by R moves that point to targetAngle + R, and we need that to be 0 (top).
        // modulo trick finds the exact abs forward angle the wheel needs to hit to align perfectly with the top pointer (0)
        const wantMod= (((-targetAngle) % 360) + 360) % 360;

        //Finds exactly where the wheel is sitting right now in its current 360 cycle
        const currentMod = ((rotation % 360) + 360) % 360;
        //calculate the exact positive degree diff needed to move from the current position forward to the winning position
        const delta = (wantMod - currentMod + 360) % 360;
        // Adding dramatic flare so that instead of just creeping forward by delta degrees, the wheel spin vigorously
        const turns = MIN_TURNS + Math.floor(Math.random() * (MAX_TURNS - MIN_TURNS + 1));

        setActiveIndex(target);
        setPhase('spinning');
        setRotation(rotation + turns + 360 + delta);
    };

    const openGift = () => {
        if (activeIndex === null) return;
        onOpenAge(segments[activeIndex].age);
        setPhase('revealed');
    }

    // "No" keeps that gift unopened - it can come up again on a later spin.
    const backToWheel = () => {
        setPhase('idle');
        setActiveIndex(null);
    };

    const viewOpened = (index: number) => {
        setActiveIndex(index);
        setPhase('revealed');
    };

    // -- Gift View ---
    if (phase === 'revealed' && activeIndex !== null){
        const { age, gift } = segments[activeIndex];
        return (
            <div className="wheel__gift">
                <span className="wheel__gift-age">🎁 {age} 岁的礼物</span>
                <h4 className="wheel__gift-title">{gift.title}</h4>
                <p className="wheel__gift-body">{gift.body}</p>
                {gift.video && <SecretVideo video={gift.video} title={gift.title}/>}
                <button className="btn btn-primary wheel__gift-back" onClick={backToWheel}>
                    {remaining.length > 0 ? '继续转盘' : '回到转盘'}
                </button>
            </div>
        );
    }

    // Wheel view
    const spinning = phase === 'spinning';
    const openedSegments = segments.filter((s) => openedAges.includes(s.age));

    return (
        <div className="wheel">
            <div className="wheel__stage">
                <div className="wheel__pointer" aria-hidden="true" />
                <div 
                    className="wheel__disc"
                    style={{
                        background: gradient,
                        transform: `rotate(${rotation}deg)`,
                        transitionDuration: `${SPIN_MS}ms`,
                    }}
                    onTransitionEnd={((e) => {
                        if (e.target === e.currentTarget && e.propertyName === 'transform') finishSpin();
                    })}
                >
                    {segments.map((s, i) => (
                        <div 
                            key={s.age}
                            className="wheel__label"
                            style={{ transform: `rotate(${(i + 0.5) * sliceDeg}deg)`, color: SLICE_COLORS[i % SLICE_COLORS.length].fg }}
                        >
                            <span>
                                {s.age}
                                {openedAges.includes(s.age) ? ' ✓' : ''}
                            </span>
                        </div>
                    ))}
                </div>
                <div className="wheel__hub" aria-hidden="true">
                    ♡
                </div>
            </div>

            <div className="wheel_controls" aria-live="polite">
                {phase === 'confirm' && activeIndex !== null ? (
                    <>
                        <p className="wheel__status">
                            转到了 <strong> {segments[activeIndex].age}岁</strong>！要打开这个礼物吗？
                        </p>
                        <div className="wheel__buttons">
                            <button type="button" className="btn btn-primary" onClick={openGift}>
                                打开 ♡
                            </button>
                            <button type="button" className="btn btn-ghost" onClick={backToWheel}>
                                先不要
                            </button>
                        </div>
                    </>
                ) : remaining.length === 0 ? (
                    <p className="wheel__status">
                        {count} 份礼物都打开啦， <strong>生日快乐</strong> ♡
                    </p>
                ) : (
                    <>
                        <p className="wheel__status">{spinning ? "转动中..." : `还有${remaining.length} 份礼物等着你`}</p>
                        <button type="button" className="btn btn-primary" onClick={spin} disabled={spinning}>
                            {spinning ? '转动中' : '转动轮盘' }
                        </button>
                    </>
                )}
            </div>

            {openedSegments.length > 0 && (
                <div className="wheel__opened">
                    <span className="wheel__opened-label">已打开：</span>
                    {openedSegments.map((s) => (
                        <button 
                            key={s.age}
                            className="wheel__chip"
                            type="button"
                            onClick={() => viewOpened(segments.indexOf(s))}
                            disabled={spinning || phase === 'confirm'}
                        >
                            {s.age} 岁
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}