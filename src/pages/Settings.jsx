
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/useAuth';

function Settings() {
  const { user } = useAuth();

  const [fullName, setFullName] = useState(
    user?.user_metadata?.full_name || ''
  );

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Update profile information
  async function handleProfileUpdate(e) {
    e.preventDefault();

    setProfileMessage('');
    setProfileError('');

    if (!fullName.trim()) {
      setProfileError('Please enter your full name.');
      return;
    }

    setProfileLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
        },
      });

      if (error) {
        setProfileError(error.message);
      } else {
        setProfileMessage(
          'Your profile has been updated successfully.'
        );
      }
    } catch (error) {
      setProfileError('Something went wrong. Please try again.');
    } finally {
      setProfileLoading(false);
    }
  }

  // Change account password
  async function handlePasswordUpdate(e) {
    e.preventDefault();

    setPasswordMessage('');
    setPasswordError('');

    if (!user?.email) {
      setPasswordError(
        'Unable to verify your account. Please log in again.'
      );
      return;
    }

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError(
        'Your new password must contain at least 6 characters.'
      );
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError(
        'Your new password must be different from your current password.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Your new passwords do not match.');
      return;
    }

    setPasswordLoading(true);

    try {
      // Verify the current password
      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email: user.email,
          password: currentPassword,
        });

      if (signInError) {
        setPasswordError('Your current password is incorrect.');
        return;
      }

      // Update account password
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setPasswordError(error.message);
        return;
      }

      setPasswordMessage(
        'Your password has been changed successfully.'
      );

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

    } catch (error) {
      setPasswordError(
        'Something went wrong. Please try again.'
      );
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="dashboard-content">

      <div className="welcome-section">
        <div>
          <h2>Settings</h2>
          <p>Manage your account information and security.</p>
        </div>
      </div>

      <div className="settings-container">

        {/* Profile Settings */}
        <div className="dashboard-card settings-card">

          <div className="settings-card-header">
            <div className="settings-icon">
              <i className="bi bi-person-circle"></i>
            </div>

            <div>
              <h4>Profile Information</h4>
              <p>Update your personal account details.</p>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate}>

            <div className="settings-form-group">
              <label htmlFor="settings-name">
                Full Name
              </label>

              <input
                id="settings-name"
                type="text"
                className="form-control"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="settings-form-group">
              <label htmlFor="settings-email">
                Email Address
              </label>

              <input
                id="settings-email"
                type="email"
                className="form-control"
                value={user?.email || ''}
                readOnly
              />

              <small>
                Your registered email address cannot be changed here.
              </small>
            </div>

            {profileError && (
              <div className="alert alert-danger py-2">
                {profileError}
              </div>
            )}

            {profileMessage && (
              <div className="alert alert-success py-2">
                {profileMessage}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-success settings-save-btn"
              disabled={profileLoading}
            >
              {profileLoading ? 'Saving...' : 'Save Changes'}
            </button>

          </form>
        </div>

        {/* Password Settings */}
        <div className="dashboard-card settings-card">

          <div className="settings-card-header">
            <div className="settings-icon password-settings-icon">
              <i className="bi bi-shield-lock"></i>
            </div>

            <div>
              <h4>Change Password</h4>
              <p>Keep your account secure with a strong password.</p>
            </div>
          </div>

          <form onSubmit={handlePasswordUpdate}>

            {/* Current Password */}
            <div className="settings-form-group">
              <label htmlFor="current-password">
                Current Password
              </label>

              <div className="password-input-wrapper">
                <input
                  id="current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  className="form-control"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter your current password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowCurrentPassword(!showCurrentPassword)
                  }
                  aria-label={
                    showCurrentPassword ? 'Hide password' : 'Show password'
                  }
                >
                  <i
                    className={`bi ${
                      showCurrentPassword ? 'bi-eye-slash' : 'bi-eye'
                    }`}
                  ></i>
                </button>
              </div>
            </div>

            {/* New Password */}
            <div className="settings-form-group">
              <label htmlFor="new-password">
                New Password
              </label>

              <div className="password-input-wrapper">
                <input
                  id="new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  className="form-control"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter your new password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowNewPassword(!showNewPassword)
                  }
                  aria-label={
                    showNewPassword ? 'Hide password' : 'Show password'
                  }
                >
                  <i
                    className={`bi ${
                      showNewPassword ? 'bi-eye-slash' : 'bi-eye'
                    }`}
                  ></i>
                </button>
              </div>

              <small>Use at least 6 characters.</small>
            </div>

            {/* Confirm New Password */}
            <div className="settings-form-group">
              <label htmlFor="confirm-password">
                Confirm New Password
              </label>

              <div className="password-input-wrapper">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="form-control"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? 'Hide password' : 'Show password'
                  }
                >
                  <i
                    className={`bi ${
                      showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'
                    }`}
                  ></i>
                </button>
              </div>
            </div>

            {passwordError && (
              <div className="alert alert-danger py-2">
                {passwordError}
              </div>
            )}

            {passwordMessage && (
              <div className="alert alert-success py-2">
                {passwordMessage}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-success settings-save-btn"
              disabled={passwordLoading}
            >
              {passwordLoading ? 'Updating...' : 'Update Password'}
            </button>

          </form>
        </div>

      </div>

    </div>
  );
}

export default Settings;
