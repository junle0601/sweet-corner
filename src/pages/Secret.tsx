// import { useState, useEffect, act } from "react";
// import { listSecrets, listUnlockedSecretIds, unlockSecret, type SecretCard } from "../services/secretService";
// import type { SecretContent, SecretItem } from "../types";
// import './Secret.css';
// import PasswordModal from "../components/PasswordModal";

// export default function Secret() {

//     const [secrets, setSecrets] = useState<SecretCard[]>([]);
//     const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState<string | null>(null);


//     //state
//     const [activeItem, setActiveItem] = useState<SecretCard | null>(null);
//     // const [revealItem, setRevealItem] = useState<SecretItem | null>(null);
//     const [revealContent, setRevealContent] = useState<{ card: SecretCard; content: SecretContent } | null>(
//         null
//     );

//     useEffect(() => {
//         let active = true;
//         Promise.all([listSecrets(), listUnlockedSecretIds()])
//             .then(([cards, unlocked]) => {
//                 if (!active) return;
//                 setSecrets(cards);
//                 setUnlockedIds(unlocked);
//             })
//             .catch((err) => active && setError(err instanceof Error ? err.message : '加载失败'))
//             .finally(() => active && setLoading(false));
//         return () => {
//             active = false;
//         };
//     }, []);

//     const handleCardClick = (card: SecretCard) => {
//         if (!unlockedIds.includes(card.id)) {
//             setActiveItem(card);
//             return;
//         }
//         // Already unlocked before - re-fetch the content without peompting again.
//         // unlock_secret still requires a password, so we keep a lightweight
//         // re-reveal path here by just reopening the password modal instead
//         setActiveItem(card);
//     };

//     const handlePasswordSubmit = async (password: string): Promise<boolean> => {
//         if(!activeItem) return false;
//         const content = await unlockSecret(activeItem.id, password);
//         if (!content) return false;

//         setUnlockedIds((prev) => (prev.includes(activeItem.id) ? prev : [...prev, activeItem.id]));
//         setRevealContent({ card: activeItem, content });
//         setActiveItem(null);
//         return true;

//         // const correct = password.trim().toLowerCase() === activeItem.password.toLowerCase();
//         // if (correct) {
//         //     setUnlockedIds((prev) => [...prev, activeItem.id]);
//         //     setRevealItem(activeItem);
//         //     setActiveItem(null);
//         // }
//         // return correct;
//     }

//     return (
//         <div className="secret-page">
//             <div className="container">
//                 <h1 className="secret-page__title">
//                     用爱意解锁甜蜜蜜
//                 </h1>
//                 <p className="secret-page__subtitle">
//                     输入密码才能解开秘密～
//                 </p>

//                 {error && <p className="secret-page__error">{error}</p>}
//                 {!loading && !error && secrets.length === 0 && (
//                     <p className="secret-page__empty">没有任何秘密哦～</p>
//                 )}


//                 <div className="secret-grid">
//                     {secrets.map((item) => {
//                         const unlocked = unlockedIds.includes(item.id);
//                         return (
//                             <button
//                                 key={item.id}
//                                 className={'secret-card' + (unlocked ? ' secret-card--unlocked' : '')}
//                                 onClick={() => handleCardClick(item)}
//                                 type="button">
//                                     <span className="secret-card__icon" aria-hidden="true">
//                                         {unlocked ? '💌' : '🔒'}
//                                     </span>
//                                     <p className="secret-card__eyebrow">{item.subtitle}</p>
//                                     <h3 className="secret-card__title">{item.title}</h3>
//                                     <p className="secret-card__helper">{item.helper}</p>
//                                     <span className="secret-card__cta">{unlocked ? '查看':'未解锁'}</span>
//                             </button>
//                         );
//                     })}
//                 </div>
//             </div>

//             {activeItem && (
//                 <PasswordModal
//                 title={activeItem?.title}
//                 onSubmit={handlePasswordSubmit}
//                 onClose={() => setActiveItem(null)}
//             />
//             )}

//             {revealContent && (
//                 <div 
//                     className="secret-reveal__backdrop" 
//                     role="presentation"
//                     onClick={() => setRevealContent(null)}
//                 >
//                     <div 
//                         className="secret-reveal"
//                         role="dialog"
//                         aria-modal="true"
//                         onClick={(e) => e.stopPropagation()}>
//                         <button 
//                             className="secret-reveal__close"
//                             onClick={() => setRevealContent(null)}
//                             aria-label="关闭"
//                             type="button">
//                             ×
//                         </button>
//                         <span className="secret-reveal__icon" aria-hidden="true">
//                             💌
//                         </span>
//                         <h3 className="secret-reveal__title">
//                             {revealContent.content.heading}
//                         </h3>
//                         <p className="secret-reveal__body">
//                             {revealContent.content.body}
//                         </p>
//                     </div>
//                 </div>
//             )}
                
//         </div>
//     );
// }
//--------------

// import { useState } from 'react';
// import PasswordModal from '../components/PasswordModal';
// import { secretItems } from '../data/dummyData';
// import type { SecretItem } from '../types';
// import './Secret.css';

// export default function Secret() {
//   const [activeItem, setActiveItem] = useState<SecretItem | null>(null);
//   const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
//   const [revealItem, setRevealItem] = useState<SecretItem | null>(null);

//   const handleCardClick = (item: SecretItem) => {
//     if (unlockedIds.includes(item.id)) {
//       setRevealItem(item);
//     } else {
//       setActiveItem(item);
//     }
//   };

//   const handlePasswordSubmit = (password: string): boolean => {
//     if (!activeItem) return false;
//     const correct = password.trim().toLowerCase() === activeItem.password.toLowerCase();
//     if (correct) {
//       setUnlockedIds((prev) => [...prev, activeItem.id]);
//       setRevealItem(activeItem);
//       setActiveItem(null);
//     }
//     return correct;
//   };

//   return (
//     <div className="secret-page">
//       <div className="container">
//         <h1 className="secret-page__title">用爱意解锁甜秘密</h1>
//         <p className="secret-page__subtitle">
//           这里是我藏起来的小心思，输入密码才能打开哦
//         </p>

//         <div className="secret-grid">
//           {secretItems.map((item) => {
//             const unlocked = unlockedIds.includes(item.id);
//             return (
//               <button
//                 key={item.id}
//                 className={'secret-card' + (unlocked ? ' secret-card--unlocked' : '')}
//                 onClick={() => handleCardClick(item)}
//                 type="button"
//               >
//                 <span className="secret-card__icon" aria-hidden="true">
//                   {unlocked ? '💌' : '🔒'}
//                 </span>
//                 <p className="secret-card__eyebrow">{item.subtitle}</p>
//                 <h3 className="secret-card__title">{item.title}</h3>
//                 <p className="secret-card__helper">{item.helper}</p>
//                 <span className="secret-card__cta">{unlocked ? '再次查看' : 'Locked Box'}</span>
//               </button>
//             );
//           })}
//         </div>
//       </div>

//       {activeItem && (
//         <PasswordModal
//           title={activeItem.title}
//           onSubmit={handlePasswordSubmit}
//           onClose={() => setActiveItem(null)}
//         />
//       )}

//       {revealItem && (
//         <div className="secret-reveal__backdrop" role="presentation" onClick={() => setRevealItem(null)}>
//           <div
//             className="secret-reveal"
//             role="dialog"
//             aria-modal="true"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <button
//               className="secret-reveal__close"
//               onClick={() => setRevealItem(null)}
//               aria-label="关闭"
//               type="button"
//             >
//               × 
//             </button>
//             <span className="secret-reveal__icon" aria-hidden="true">
//               💌
//             </span>
//             <h3 className="secret-reveal__title">{revealItem.content.heading}</h3>
//             <p className="secret-reveal__body">{revealItem.content.body}</p>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { useState } from 'react';
import PasswordModal from '../components/PasswordModal';
import SecretVideo from '../components/SecretVideo.tsx';
import { secretItems } from '../data/dummyData';
import type { SecretItem } from '../types';
import './Secret.css';
import BirthdayGifts from '../components/BirthdayGifts';

export default function Secret() {
  const [activeItem, setActiveItem] = useState<SecretItem | null>(null);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [revealItem, setRevealItem] = useState<SecretItem | null>(null);
  // Revealed gifts are stored here so closing the dialog preserves progress.
  // Resets on page reload, same as the unlock state above.
  const [openedAgesByItem, setOpenedAgesByItem] = useState<Record<string, number[]>>({});

  const handleCardClick = (item: SecretItem) => {
    if (unlockedIds.includes(item.id)) {
      setRevealItem(item);
    } else {
      setActiveItem(item);
    }
  };

  const handlePasswordSubmit = (password: string): boolean => {
    if (!activeItem) return false;
    const correct = password.trim().toLowerCase() === activeItem.password.toLowerCase();
    if (correct) {
      setUnlockedIds((prev) => [...prev, activeItem.id]);
      setRevealItem(activeItem);
      setActiveItem(null);
    }
    return correct;
  };

  const handleOpenAge = (itemId: string, age: number) => {
    setOpenedAgesByItem((prev) => {
      const current = prev[itemId] ?? [];
      const gifts = [...(secretItems.find((item) => item.id === itemId)?.content.birthdayGifts ?? [])]
        .sort((a, b) => a.age - b.age);
      const next = gifts.find((gift) => !current.includes(gift.age));
      // Enforce the sequence in the state owner as well as on the buttons.
      if (!next || next.age !== age) return prev;
      return { ...prev, [itemId]: [...current, age] };
    });
  };

  const revealClass = revealItem?.content.birthdayGifts
    ? ' secret-reveal--birthday'
    : revealItem?.content.video
      ? ' secret-reveal--wide'
      : '';

  return (
    <div className="secret-page">
      <div className="container">
        <h1 className="secret-page__title">用爱意解锁甜秘密</h1>
        <p className="secret-page__subtitle">这里是我藏起来的小心思，输入密码才能打开哦</p>

        <div className="secret-grid">
          {secretItems.map((item) => {
            const unlocked = unlockedIds.includes(item.id);
            return (
              <button
                key={item.id}
                className={'secret-card' + (unlocked ? ' secret-card--unlocked' : '')}
                onClick={() => handleCardClick(item)}
                type="button"
              >
                <span className="secret-card__icon" aria-hidden="true">
                  {unlocked ? '💌' : '🔒'}
                </span>
                <p className="secret-card__eyebrow">{item.subtitle}</p>
                <h3 className="secret-card__title">{item.title}</h3>
                <p className="secret-card__helper">{item.helper}</p>
                <span className="secret-card__cta">{unlocked ? '再次查看' : 'Locked Box'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeItem && (
        <PasswordModal
          title={activeItem.title}
          onSubmit={handlePasswordSubmit}
          onClose={() => setActiveItem(null)}
        />
      )}

      {revealItem && (
        <div className="secret-reveal__backdrop" role="presentation" onClick={() => setRevealItem(null)}>
          <div
            className={'secret-reveal' + revealClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby="secret-reveal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="secret-reveal__close"
              onClick={() => setRevealItem(null)}
              aria-label="关闭"
              type="button"
            >
              ×
            </button>
            <span className="secret-reveal__icon" aria-hidden="true">
              💌
            </span>
            <h3 id="secret-reveal-title" className="secret-reveal__title">{revealItem.content.heading}</h3>
            <p className="secret-reveal__body">{revealItem.content.body}</p>

            {/* Closing the dialog unmounts this, which also stops playback. */}
            {revealItem.content.birthdayGifts && (
              <BirthdayGifts
                key={revealItem.id}
                gifts={revealItem.content.birthdayGifts}
                revealedAges={openedAgesByItem[revealItem.id] ?? []}
                onRevealAge={(age) => handleOpenAge(revealItem.id, age)}
              />
            )}
            {revealItem.content.video && (
              <SecretVideo video={revealItem.content.video} title={revealItem.content.heading} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
