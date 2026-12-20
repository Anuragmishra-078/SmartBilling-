
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage } from '../api.js';
import { Pencil, X, Check, Camera, Trash2 } from 'lucide-react';

export default function Profile() {
  const {
    user,
    updateProfile,
    updateProfilePicture,
    removeProfilePicture
  } = useAuth();

  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [isEditing, setIsEditing] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(user?.profilePicture || '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  useEffect(() => {
    if (!selectedFile) {
      setPreview(user?.profilePicture || '');
      return;
    }

    const imageUrl = URL.createObjectURL(selectedFile);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [selectedFile, user?.profilePicture]);

  const initials = (user?.name || 'U')
    .trim()
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError('');
    setSuccess('');

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setError('Only JPG, PNG and WEBP images are allowed');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB');
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      const data = await updateProfilePicture(selectedFile);

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      setSuccess(data.message || 'Profile picture updated successfully');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePicture = async () => {
    if (!window.confirm('Are you sure you want to remove your profile picture?')) {
      return;
    }

    try {
      setRemoving(true);
      setError('');
      setSuccess('');

      const data = await removeProfilePicture();

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      setSuccess(data.message || 'Profile picture removed successfully');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRemoving(false);
    }
  };

  const handleEdit = () => {
    setName(user?.name || '');
    setSelectedFile(null);
    setError('');
    setSuccess('');
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(user?.name || '');
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    setError('');
    setSuccess('');
    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }

    try {
      setSaving(true);

      const data = await updateProfile(name.trim());

      setSuccess(data.message || 'Profile updated successfully');
      setIsEditing(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page profile-page">
      <div className="profile-container">
        <div className="profile-heading">
          <div>
            <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
            <h1>My Profile</h1>
            <p>View and manage your SmartBilling account details.</p>
          </div>
        </div>

        <div className="profile-card">
          <div className="profile-top">
            <div className="profile-avatar">
              {preview ? (
                <img src={preview} alt="Profile" />
              ) : (
                initials
              )}
            </div>

            <div className="profile-user-info">
              <h2>{user?.name}</h2>
              <p>{user?.email}</p>
              <span className="profile-role">
                {user?.role === 'admin' ? 'Administrator' : 'User'}
              </span>
            </div>
          </div>

          <div className="profile-picture-controls">
            <div>
              <h3>Profile Picture</h3>
             
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              hidden
            />

            <div className="profile-picture-buttons">
              {(!user?.profilePicture || isEditing) && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading || removing}
                >
                  <Camera size={16} />
                  {user?.profilePicture ? 'Change Photo' : 'Choose Photo'}
                </button>
              )}

              {user?.profilePicture && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleRemovePicture}
                  disabled={removing || uploading}
                >
                  <Trash2 size={16} />
                  {removing ? 'Removing...' : 'Remove Photo'}
                </button>
              )}
            </div>

            {selectedFile && (
              <div className="profile-upload-actions">
                <span>{selectedFile.name}</span>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleUpload}
                  disabled={uploading || removing}
                >
                  {uploading ? 'Uploading...' : 'Save Photo'}
                </button>

                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setSelectedFile(null);

                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                  disabled={uploading}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="profile-divider"></div>

          {error && (
            <div className="profile-message profile-error">{error}</div>
          )}

          {success && (
            <div className="profile-message profile-success">{success}</div>
          )}

          <form onSubmit={handleSubmit} className="profile-form">
            <div className="profile-section-title">
              <h3>Personal Information</h3>
              <p>
                {isEditing
                  ? 'Edit your personal account information.'
                  : 'Your account information is displayed below.'}
              </p>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                readOnly={!isEditing}
                required
                minLength={2}
              />
            </div>

            <div className="profile-field">
              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                readOnly
              />
            </div>

            <div className="profile-field">
              <label htmlFor="profile-role">Account Role</label>
              <input
                id="profile-role"
                type="text"
                value={user?.role === 'admin' ? 'Administrator' : 'User'}
                readOnly
              />
            </div>

            <div className="profile-actions">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={handleCancel}
                    disabled={saving || uploading}
                  >
                    <X size={16} /> Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving || name.trim() === user?.name}
                  >
                    <Check size={16} />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleEdit}
                >
                  <Pencil size={16} /> Edit Profile
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
