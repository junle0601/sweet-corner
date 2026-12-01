import { useEffect, useRef, useState } from 'react';
import SecretVideo from './SecretVideo';
import type { BirthdayGift } from '../types';
import './BirthdayGifts.css';

interface BirthdayGiftsProps {
  gifts: BirthdayGift[];
  revealedAges: number[];
  onRevealAge: (age: number) => void;
}

export default function BirthdayGifts({ gifts, revealedAges, onRevealAge }: BirthdayGiftsProps) {
  const [activeAge, setActiveAge] = useState<number | null>(null);
  const [showGift, setShowGift] = useState(false);
  const storyHeading = useRef<HTMLHeadingElement>(null);
  const ordered = [...gifts].sort((a, b) => a.age - b.age);
  const nextIndex = ordered.findIndex(({ age }) => !revealedAges.includes(age));
  const canOpen = (index: number) => nextIndex === -1 || index <= nextIndex;
  const activeIndex = ordered.findIndex(({ age }) => age === activeAge);
  const active = activeIndex >= 0 && canOpen(activeIndex) ? ordered[activeIndex] : null;
  const completed = nextIndex === -1 ? ordered.length : nextIndex;

  useEffect(() => {
    // Start each long letter at its heading, including when using the next-age button.
    if (activeAge === null) return;
    storyHeading.current?.focus({ preventScroll: true });
    storyHeading.current?.scrollIntoView({ block: 'start' });
  }, [activeAge]);

  const openAge = (index: number) => {
    if (!canOpen(index)) return;
    setActiveAge(ordered[index].age);
    // Every visit starts with the description, even for a previously revealed gift.
    setShowGift(false);
  };

  const reveal = () => {
    if (!active || !canOpen(activeIndex)) return;
    onRevealAge(active.age);
    setShowGift(true);
  };

  if (!ordered.length) return null;

  return (
    <section className="birthday-gifts" aria-label="生日礼物">
      <p className="birthday-gifts__progress" role="status">
        {completed === ordered.length
          ? '七份心意都揭晓啦，生日快乐 ♡'
          : `已揭晓 ${completed} / ${ordered.length} 份礼物 · 揭晓后才能打开下一岁`}
      </p>

      <ol className="birthday-gifts__ages">
        {ordered.map(({ age }, index) => {
          const unlocked = canOpen(index);
          const revealed = index < completed;
          return (
            <li key={age}>
              <button
                type="button"
                className="birthday-gifts__age"
                disabled={!unlocked}
                aria-pressed={activeAge === age}
                aria-controls="birthday-gift-detail"
                aria-label={`${age} 岁，${revealed ? '再次打开' : unlocked ? '打开' : '未解锁'}`}
                onClick={() => openAge(index)}
              >
                <span>{age}岁</span>
                <small>{revealed ? '已揭晓 ✓' : unlocked ? '打开 ♡' : '未解锁'}</small>
              </button>
            </li>
          );
        })}
      </ol>

      <div id="birthday-gift-detail" className="birthday-gifts__detail" aria-live="polite">
        {active ? (
          <div key={active.age}>
            <p className="birthday-gifts__eyebrow">给 {active.age} 岁的你</p>
            <h4 ref={storyHeading} tabIndex={-1} className="birthday-gifts__story-title">
              {active.heading ?? `${active.age} 岁的故事`}
            </h4>
            <p className="birthday-gifts__description">{active.description}</p>
            {!!active.media?.length && (
              <div className="birthday-gifts__story-media" aria-label="故事里的回忆">
                {active.media.map((media, index) => (
                  <figure key={`${active.age}-${index}`}>
                    {media.kind === 'image' ? (
                      <img
                        className="birthday-gifts__photo"
                        src={media.src}
                        alt={media.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <SecretVideo video={media.video} title={media.title} />
                    )}
                    {media.caption && <figcaption>{media.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
            {!showGift ? (
              <button type="button" className="btn btn-primary" onClick={reveal}>
                揭晓
              </button>
            ) : (
              <div className="birthday-gifts__reveal">
                <h4>{active.gift.title}</h4>
                <p>{active.gift.body}</p>
                {active.gift.image && (
                  <img
                    className="birthday-gifts__photo"
                    src={active.gift.image.src}
                    alt={active.gift.image.alt}
                  />
                )}
                {active.gift.video && (
                  <SecretVideo video={active.gift.video} title={active.gift.title} />
                )}
                {activeIndex + 1 < ordered.length && (
                  <button
                    type="button"
                    className="btn btn-primary birthday-gifts__next"
                    disabled={!canOpen(activeIndex + 1)}
                    onClick={() => openAge(activeIndex + 1)}
                  >
                    打开 {ordered[activeIndex + 1].age} 岁
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="birthday-gifts__description">从 18 岁开始，一岁一份心意，慢慢打开吧。</p>
        )}
      </div>
    </section>
  );
}
