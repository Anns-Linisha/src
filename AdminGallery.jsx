import React, { useState, useEffect, useRef } from 'react';
import './AdminGallery.css'; // Let's also create this CSS file later or use inline styles for now.

export function AdminGallery() {
    const [images, setImages] = useState([]);
    const [altText, setAltText] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchImages();
    }, []);

    const fetchImages = async () => {
        try {
            const res = await fetch('/api/gallery');
            if (res.ok) {
                const data = await res.json();
                setImages(data);
            }
        } catch (error) {
            console.error('Error fetching images:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('altText', altText);
        if (selectedFile) {
            formData.append('image', selectedFile);
        }

        try {
            const url = editingId ? `/api/gallery/${editingId}` : '/api/gallery';
            const method = editingId ? 'PUT' : 'POST';
            
            const res = await fetch(url, {
                method: method,
                body: formData
            });

            if (res.ok) {
                setAltText('');
                setSelectedFile(null);
                setEditingId(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
                fetchImages();
                alert(`Image successfully ${editingId ? 'updated' : 'uploaded'}!`);
            } else {
                alert('Failed to save image.');
            }
        } catch (error) {
            console.error('Error saving image:', error);
            alert('An error occurred while saving the image.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this image?')) return;

        try {
            const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchImages();
            } else {
                alert('Failed to delete image.');
            }
        } catch (error) {
            console.error('Error deleting image:', error);
        }
    };

    const handleEdit = (img) => {
        setEditingId(img._id);
        setAltText(img.altText);
        window.scrollTo(0, 0); // scroll to the form
    };

    const cancelEdit = () => {
        setEditingId(null);
        setAltText('');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="admin-gallery-container">
            <h2>Campus Gallery Management</h2>
            <br />
            <div className="admin-form-section">
                <h3>{editingId ? 'Edit Image' : 'Upload New Image'}</h3>
                <form onSubmit={handleSubmit}>
                    <div>
                        <label>Image Title / Alt Text: </label>
                        <input 
                            type="text" 
                            value={altText} 
                            onChange={(e) => setAltText(e.target.value)} 
                            required 
                            placeholder="e.g. Main Campus Library"
                        />
                    </div>
                    <div>
                        <label>Select Image (Max 50MB): </label>
                        <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => setSelectedFile(e.target.files[0])} 
                            ref={fileInputRef}
                            required={!editingId} // Image is optional when editing (just updating alt text)
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button type="submit">
                            {editingId ? 'Update Image Metadata' : 'Upload Image'}
                        </button>
                        {editingId && (
                            <button type="button" onClick={cancelEdit}>
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <hr />
            <br />
            <h3>Current Gallery Images</h3>
            <div className="admin-gallery-grid">
                {images.length === 0 ? <p>No images found in the gallery.</p> : images.map((img) => (
                    <div key={img._id} className="admin-gallery-card">
                        <img src={img.imageUrl} alt={img.altText} />
                        <h4>{img.altText}</h4>
                        <div className="card-actions">
                            <button onClick={() => handleEdit(img)} style={{ background: '#ffc107', color: '#000' }}>Edit</button>
                            <button onClick={() => handleDelete(img._id)} style={{ background: '#dc3545', color: 'white' }}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default AdminGallery;
