import { useRef, useState, type FormEvent } from "react";
import { addGalleryItem } from "../services/galleryService";
import type { GalleryItem } from "../types";
import './AddMemoryModal.css'

interface AddMemoryModalProps {
    tenantId: string;
    onClose: () => void;
    // onAdd must be a function that receives one GalleryItem object and returns nothing.
    onAdd: (item: GalleryItem) => void;
}

const FALLBACK_IMAGE = 
    'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=1200&auto=format&fit=crop';

export default function AddMemoryModal({ tenantId, onClose, onAdd }: AddMemoryModalProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Standard HTML <input type="file"/> elements are difficult to style cleanly.
    // Create a ref to this input so that we can hide it with CSS(display: none) and
    // programmatically trigger it with custom button   
    // Keep a reference to smtg without causing a re-render when reference changes.
    const fileInputRef = useRef<HTMLInputElement>(null);


    // ChangeEvent = means that a form element's value has changed
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if(!selected) return;

        setFile(selected);

        // browser API, generates a localized, temporary string URL (blob:http...)
        // representing the file sitting on user's hard drive, this let me immediately drop it
        // into an <img src={preview} /> tag for an instant viewing
        const url = URL.createObjectURL(selected);
        setPreview(url);
    };

    const handleSubmit = async (e: FormEvent) => {
        // prevents browser from doing its normal form submission, which would usually refresh/navigate the page.
        e.preventDefault();
        if(!title.trim()) return;
        
        setSaving(true);
        console.log("saving: "+saving);
        setError(null);

        try {
            const item = await addGalleryItem({
                tenantId,
                file,
                fallbackImageUrl: FALLBACK_IMAGE,
                title: title.trim(),
                description: description.trim(),
                tags: tags
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
            });
            onAdd(item);
        } catch (err) {
            setError(err instanceof Error ? err.message : '保存失败，请再试一次');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="add-modal__backdrop" role="presentation" onClick={onClose}>
            <div 
                className="add-modal"
                role="dialog"
                aria-modal="true"
                // connect the modal container to its title header, the screen reader will auto read aloud the word inside the container with id name same as add-modal-title as the modal opens
                aria-labelledby="add-modal-title"
                onClick={(e) => e.stopPropagation()}
                >
                    <button 
                        className="add-modal__close"
                        onClick={onClose}
                        aria-label="关闭"
                        type="button"
                        >
                            ×
                    </button>
                    <p className="eyebrow">ADD MEMORY</p>
                    <h3 id="add-modal-title" className="add-modal__title">
                        新增回忆
                    </h3>

                    <form className="add-modal__form" onSubmit={handleSubmit}> 
                        <button 
                            className="add-modal__dropzone"
                            type="button"
                            // Call the hidden input HTML element
                            onClick={() => fileInputRef.current?.click()}
                            >
                                {preview ? (                                
                                    <img src={preview} alt="预览图" className="add-modal__preview" />
                                ) : (
                                    <>
                                        <span className="add-modal__dropzone-icon" aria-hidden="true">
                                            🖼️
                                        </span>
                                        <span>点击选择图片</span>
                                    </>
                                )}
                        </button>
                        {/* This is hidden but JS can programmatically "click" the hidden file input */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            hidden    
                        />

                        {/* <label> tells the browser that the piece of text from span and the input belong together as one form field
                            we can click on the label to focus on the input
                        */}
                        <label className="add-modal__field">
                            <span>标题</span>
                            <input 
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="例子：夏日下的浪漫" 
                                required
                            />
                        </label>

                        <label className="add-modal__field">
                            <span>描述</span>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="描述这照片的故事..."
                                rows={3}
                            >

                            </textarea>
                        </label>

                        <label className="add-modal__field">
                            <span>标签 （用逗号分开）</span>
                            <input 
                                type="text" 
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="夏天, 浪漫, 二人世界"
                            />
                        </label>

                        {error && <p className="add-modal__error">保存失败</p> }


                        <div className="add-modal__actions">
                            <button 
                                className="btn btn-ghost"
                                onClick={onClose}
                            >
                                取消
                            </button>
                            <button 
                                className="btn btn-primary"
                                type="submit"
                                disabled={saving}
                            >
                                {saving ? '保存中' : '保存回忆'}
                            </button>
                        </div>
                    </form>
            </div>
        </div>
    );
}