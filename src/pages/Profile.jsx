
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/useAuth';

function Profile() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Profile picture states
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(
    user?.user_metadata?.avatar_url || ''
  );
  const [uploading, setUploading] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState('');
  const [avatarError, setAvatarError] = useState('');

  // Keep avatar synchronized with authenticated user
  useEffect(() => {
    setAvatarUrl(user?.user_metadata?.avatar_url || '');
  }, [user]);

  // Clean up temporary preview URL
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Fetch user's tasks
  useEffect(() => {
    if (!user) return;

    async function fetchTasks() {
      setLoading(true);

      const { data, error } = await supabase
        .from('tasks')
        .select('id, completed')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching profile statistics:', error.message);
      } else {
        setTasks(data || []);
      }

      setLoading(false);
    }

    fetchTasks();
  }, [user]);

  // User information
  const fullName = user?.user_metadata?.full_name || 'Daymark User';
  const email = user?.email || '';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join('');

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const completionRate = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const accountCreated = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Not available';

  // Select profile picture
  function handleFileChange(event) {
    const file = event.target.files?.[0];

    setAvatarMessage('');
    setAvatarError('');

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      setAvatarError('Please select a JPG, PNG or WEBP image.');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Image size must not exceed 2 MB.');
      event.target.value = '';
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  // Upload profile picture
  async function handleAvatarUpload() {
    if (!selectedFile || !user) return;

    setUploading(true);
    setAvatarError('');
    setAvatarMessage('');

    const extensions = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    const extension = extensions[selectedFile.type];
    const filePath = `${user.id}/avatar-${Date.now()}.${extension}`;

    try {
      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('daymark bucket')
        .upload(filePath, selectedFile, {
          cacheControl: '3600',
          upsert: false,
          contentType: selectedFile.type,
        });

      if (uploadError) throw uploadError;

      // Get public image URL
      const { data } = supabase.storage
        .from('daymark bucket')
        .getPublicUrl(filePath);

      const publicUrl = data.publicUrl;

      // Save image details in user metadata
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          avatar_url: publicUrl,
          avatar_path: filePath,
        },
      });

      if (updateError) {
        await supabase.storage
          .from('daymark bucket')
          .remove([filePath]);

        throw updateError;
      }

      // Update displayed picture
      setAvatarUrl(publicUrl);
      setSelectedFile(null);
      setPreviewUrl('');

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Remove previous picture after successful replacement
      const oldPath = user.user_metadata?.avatar_path;

      if (oldPath && oldPath !== filePath) {
        const { error: deleteError } = await supabase.storage
          .from('daymark bucket')
          .remove([oldPath]);

        if (deleteError) {
          console.error('Could not remove previous avatar:', deleteError.message);
        }
      }

      setAvatarMessage('Profile picture updated successfully!');
    } catch (error) {
      console.error('Avatar upload error:', error.message);
      setAvatarError(error.message || 'Unable to upload profile picture.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="dashboard-content">

      {/* Page Heading */}
      <div className="welcome-section">
        <div>
          <h2>My Profile</h2>
          <p>View your account information and productivity overview.</p>
        </div>
      </div>

      {/* Profile Header */}
      <div className="dashboard-card profile-header-card">

        <div className="profile-avatar-container">
          <div className="profile-avatar">
            {previewUrl || avatarUrl ? (
              <img
                src={previewUrl || avatarUrl}
                alt="Profile"
                className="profile-avatar-image"
              />
            ) : (
              initials || 'DU'
            )}
          </div>

          <button
            type="button"
            className="profile-avatar-upload"
            onClick={() => fileInputRef.current?.click()}
            title="Change profile picture"
            aria-label="Change profile picture"
          >
            <i className="bi bi-camera-fill"></i>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            hidden
          />
        </div>

        <div className="profile-header-info">
          <h3>{fullName}</h3>
          <p>{email}</p>

          <span className="profile-member-badge">
            <i className="bi bi-patch-check-fill"></i>
            Daymark Founder
          </span>

          <div className="profile-avatar-controls">
            {selectedFile && (
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={handleAvatarUpload}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Uploading...
                  </>
                ) : (
                  <>
                    <i className="bi bi-cloud-upload me-1"></i>
                    Save Picture
                  </>
                )}
              </button>
            )}

            {selectedFile && (
              <button
                type="button"
                className="btn btn-light btn-sm"
                disabled={uploading}
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewUrl('');
                  setAvatarError('');
                  setAvatarMessage('');

                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
              >
                Cancel
              </button>
            )}
          </div>

          <small className="profile-avatar-hint">
            JPG, PNG or WEBP. Maximum 2 MB.
          </small>

          {avatarMessage && (
            <div className="text-success small mt-2">
              <i className="bi bi-check-circle me-1"></i>
              {avatarMessage}
            </div>
          )}

          {avatarError && (
            <div className="text-danger small mt-2">
              {avatarError}
            </div>
          )}
        </div>

        <div className="profile-header-action">
          <a href="/settings" className="btn btn-outline-success">
            <i className="bi bi-pencil-square"></i>
            Edit Profile
          </a>
        </div>

      </div>

      {/* Productivity Statistics */}
      <div className="profile-section-heading">
        <h4>Productivity Overview</h4>
        <p>A summary of your activity on Daymark.</p>
      </div>

      <div className="stats-grid">

        <div className="dashboard-card stat-card">
          <div className="stat-info">
            <p>Total Tasks</p>
            <h3>{loading ? '...' : totalTasks}</h3>
          </div>
          <div className="stat-icon">
            <i className="bi bi-list-task"></i>
          </div>
        </div>

        <div className="dashboard-card stat-card">
          <div className="stat-info">
            <p>Completed</p>
            <h3>{loading ? '...' : completedTasks}</h3>
          </div>
          <div className="stat-icon completed-icon">
            <i className="bi bi-check-circle"></i>
          </div>
        </div>

        <div className="dashboard-card stat-card">
          <div className="stat-info">
            <p>Pending</p>
            <h3>{loading ? '...' : pendingTasks}</h3>
          </div>
          <div className="stat-icon">
            <i className="bi bi-clock-history"></i>
          </div>
        </div>

        <div className="dashboard-card stat-card">
          <div className="stat-info">
            <p>Completion Rate</p>
            <h3>{loading ? '...' : `${completionRate}%`}</h3>
          </div>
          <div className="stat-icon completed-icon">
            <i className="bi bi-graph-up-arrow"></i>
          </div>
        </div>

      </div>

      {/* Account Information */}
      <div className="profile-section-heading">
        <h4>Account Information</h4>
        <p>Your registered account details.</p>
      </div>

      <div className="dashboard-card profile-details-card">

        <div className="profile-detail-row">
          <div className="profile-detail-icon">
            <i className="bi bi-person"></i>
          </div>
          <div className="profile-detail-content">
            <span>Full Name</span>
            <strong>{fullName}</strong>
          </div>
        </div>

        <div className="profile-detail-row">
          <div className="profile-detail-icon">
            <i className="bi bi-envelope"></i>
          </div>
          <div className="profile-detail-content">
            <span>Email Address</span>
            <strong>{email}</strong>
          </div>
        </div>

        <div className="profile-detail-row">
          <div className="profile-detail-icon">
            <i className="bi bi-calendar-check"></i>
          </div>
          <div className="profile-detail-content">
            <span>Member Since</span>
            <strong>{accountCreated}</strong>
          </div>
        </div>

        <div className="profile-detail-row">
          <div className="profile-detail-icon">
            <i className="bi bi-shield-check"></i>
          </div>
          <div className="profile-detail-content">
            <span>Account Status</span>
            <strong className="profile-active-status">
              Active
            </strong>
          </div>
        </div>

      </div>

    </div>
  );
}

export default Profile;
