import { useState, useEffect } from "react";
//import { galleryItems as initialItems } from "../data/dummyData";
import type { GalleryItem } from "../types";
import './Gallery.css'
import MemoryDetailModal from "../components/MemoryDetailModal";
import AddMemoryModal from "../components/AddMemoryModal";
import { listGalleryItems } from "../services/galleryService";
import { useAuth } from "../context/AuthContext";

export default function Gallery() {
    const { tenant } = useAuth();

    // const [items, setItems] = useState<GalleryItem[]>(initialItems);
    const [items, setItems] = useState<GalleryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selected, setSelected] = useState<GalleryItem | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);

    useEffect(() => {
        let active = true;
        listGalleryItems()
            .then((data) => active && setItems(data))
            .catch((err) => active && setError(err instanceof Error ? err.message : '加载失败'))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, []);


    const handleAdd = (item: GalleryItem) => {
        setItems((prev) => [item, ...prev]);
        setShowAddModal(false);
    };

    return (
        <div className="gallery-page">
            <div className="container">
                <div className="gallery-page__head">
                    <div>
                        <p className="eyebrow">OUR SHARED ALBUM</p>
                        <h1 className="gallery-page__title">
                            回忆录
                        </h1>
                    </div>
                    <button 
                        className="gallery-page__add"
                        onClick={() => setShowAddModal(true)}
                        aria-label="新增回忆"
                        type="button">
                            +
                    </button>
                </div>

                {error && <p className="gallery-page__error">加载失败</p> }
                {!loading && !error && items.length === 0 && (
                    <p className="gallery-page__empty">还没有回忆，点击右上角的 + 添加第一个吧 ♡</p>
                )}

                <div className="gallery-grid">
                    {items.map((item) => (
                        <button 
                            className="gallery-item"
                            key={item.id}
                            onClick={() => setSelected(item)}
                            type="button"
                            >
                            <img src={item.image} alt={item.title} className="gallery-item__image" />
                            <div className="gallery-item__overlay">
                                <p className="gallery-item__date">
                                    {item.date}
                                </p>
                                <h3 className="gallery-item__title">
                                    {item.title}
                                </h3>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {selected && (
                <MemoryDetailModal item={selected} onClose={() => setSelected(null)}/>
            )}
            {showAddModal && tenant && (
                <AddMemoryModal tenantId={tenant.id}  onClose={() => setShowAddModal(false)} onAdd={handleAdd}/>
            )}
        </div>
    );
}