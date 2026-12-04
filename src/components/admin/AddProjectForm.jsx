import { useState, useRef, useEffect } from 'react';
import { validateProjectImage, uploadProjectImage } from '../../services/imageUploadService';
import { IconCheckCircle, IconX } from '../common/Icons';
import './AddProjectForm.css';

export const AddProjectForm = ({ initialProject = null, onProjectAdded, onCancel }) => {
  const isEditing = Boolean(initialProject);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialProject?.image || '');
  const [imageName, setImageName] = useState(initialProject ? 'Current project image' : '');
  const [title, setTitle] = useState(initialProject?.title || '');
  const [desc, setDesc] = useState(initialProject?.desc || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    try {
      validateProjectImage(file);
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setImageName(file.name);
    } catch (err) {
      setError(err.message || 'Unable to load the selected image.');
      setSelectedFile(null);
      setPreviewUrl(initialProject?.image || '');
      setImageName(initialProject ? 'Current project image' : '');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl('');
    setImageName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    const cleanDesc = desc.trim();

    if (!selectedFile && !previewUrl) {
      setError('Please upload a project image.');
      return;
    }
    if (!cleanTitle) {
      setError('Please enter a project title.');
      return;
    }
    if (!cleanDesc) {
      setError('Please enter a short description.');
      return;
    }

    if (
      isEditing &&
      !selectedFile &&
      cleanTitle === String(initialProject?.title || '').trim() &&
      cleanDesc === String(initialProject?.desc || '').trim()
    ) {
      setError('No changes detected. Please edit the image, title, or description before saving.');
      return;
    }

    setIsSubmitting(true);
    try {
      let finalImageUrl = previewUrl;
      if (selectedFile) {
        const { url } = await uploadProjectImage(selectedFile);
        finalImageUrl = url;
      }

      await onProjectAdded({
        image: finalImageUrl,
        title: cleanTitle,
        desc: cleanDesc
      });

      if (!isEditing) {
        handleRemoveImage();
        setTitle('');
        setDesc('');
      }
    } catch (err) {
      setError(err.message || 'Failed to save project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-project-card">
      <div className="add-project-header">
        <div>
          <h2 className="add-project-title">
            {isEditing ? 'Edit Project' : 'Add New Project'}
          </h2>
          <p className="add-project-subtitle">
            {isEditing
              ? 'Update the project image, title, or short description.'
              : 'Upload a project image, enter a title and short description to publish it on the Projects page.'}
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            className="add-project-close"
            onClick={onCancel}
            aria-label="Close form"
          >
            <IconX size={18} />
          </button>
        )}
      </div>

      {error && (
        <div className="admin-alert-error" role="alert">
          {error}
        </div>
      )}

      <form className="add-project-form" onSubmit={handleSubmit} noValidate>
        {/* 1. Project Image */}
        <div className="ap-form-group">
          <label htmlFor="project-image-input">Project Image</label>
          <div className="ap-upload-area">
            <input
              ref={fileInputRef}
              id="project-image-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageChange}
              className="ap-file-input"
            />

            {!previewUrl ? (
              <label htmlFor="project-image-input" className="ap-upload-placeholder">
                <span className="ap-upload-btn-label">Choose Project Image</span>
                <span className="ap-upload-hint">JPG, PNG, WEBP or GIF (max 10 MB)</span>
              </label>
            ) : (
              <div className="ap-preview-wrap">
                <img
                  src={previewUrl}
                  alt="Selected project preview"
                  className="ap-preview-img"
                />
                <div className="ap-preview-bar">
                  <span className="ap-preview-name">{imageName || 'Selected image'}</span>
                  <div className="ap-preview-actions">
                    <label htmlFor="project-image-input" className="ap-change-btn">
                      Change
                    </label>
                    <button
                      type="button"
                      className="ap-remove-btn"
                      onClick={handleRemoveImage}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. Project Title */}
        <div className="ap-form-group">
          <label htmlFor="project-title-input">Project Title</label>
          <input
            id="project-title-input"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g., Residential 3-Phase Panel Upgrade"
            maxLength={120}
            required
          />
        </div>

        {/* 3. Short Description */}
        <div className="ap-form-group">
          <label htmlFor="project-desc-input">Short Description</label>
          <textarea
            id="project-desc-input"
            rows={4}
            value={desc}
            onChange={(e) => {
              setDesc(e.target.value);
              if (error) setError('');
            }}
            placeholder="Briefly describe the electrical work completed..."
            maxLength={350}
            required
          />
        </div>

        <div className="ap-form-actions">
          <button
            type="submit"
            className="btn btn-primary ap-confirm-btn"
            disabled={isSubmitting}
          >
            <IconCheckCircle size={18} />
            <span>
              {isSubmitting
                ? isEditing
                  ? 'Saving Changes...'
                  : 'Uploading & Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Confirm Project'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
