import type { GalleryItem } from "../types";
import './MemoryDetailModal.css'

interface MemoryDetailModalProps {
    item: GalleryItem;
    onClose: () => void;
}

// Argument Destructuring
// If without destructuring, will need to write function by constantly repeat the word props
export default function MemoryDetailModal({ item, onClose }: MemoryDetailModalProps) {
    return (
        <div 
            className="detail-modal__backdrop" 
            role="presentation"
            onClick={onClose}>
            <div 
                className="detail-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="detail-modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="detail-modal__image-wrap">
                    <img src={item.image} alt={item.title} className="detail-modal__image" />
                </div>

                <div className="detail-modal__body">
                    <div className="detail-modal__head">
                        <p className="detail-modal__date">
                            <span aria-hidden="true"> {item.date.toUpperCase()} </span>
                        </p>
                        <button 
                            className="detail-modal__close"
                            onClick={onClose}
                            aria-label="关闭"
                            type="button"
                            >
                                ×
                        </button>
                    </div>

                    <h3 id="detail-modal-title" className="detail-modal__title">
                        {item.title}
                    </h3>

                    <p className="detail-modal__desc">{item.description}</p>

                        {item.tags.length > 0 && (
                            <div className="detail-modal__tags">
                                {item.tags.map((tag) => (
                                    <span key={tag} className="detail-modal__tag">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

            </div>
        </div>
    );
}   