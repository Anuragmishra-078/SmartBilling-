
import { useEffect, useState } from 'react';
import { X, Eye } from 'lucide-react';
import api, { errorMessage, formatDate, money } from '../api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');

  useEffect(() => {
    api
      .get('/admin/users')
      .then((res) => setUsers(res.data.users))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const getInitials = (name) => {
    return (name || 'U')
      .trim()
      .split(' ')
      .map((word) => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Users</h1>
          <p className="muted">{users.length} registered accounts</p>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th className="num">Invoices</th>
                <th className="num">Billed</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="admin-user-name">
                      {u.profilePicture ? (
                        <button
                          type="button"
                          className="admin-user-avatar admin-user-avatar-button"
                          onClick={() => setSelectedImage(u.profilePicture)}
                          aria-label={`View ${u.name}'s profile picture`}
                        >
                          <img src={u.profilePicture} alt={u.name} />
                        </button>
                      ) : (
                        <div className="admin-user-avatar">
                          {getInitials(u.name)}
                        </div>
                      )}

                      <span>{u.name}</span>
                    </div>
                  </td>

                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td className="num">{u.invoiceCount}</td>
                  <td className="num">{money(u.revenue)}</td>

                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost admin-view-profile"
                      onClick={() => setSelectedUser(u)}
                    >
                      <Eye size={15} />
                      View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedUser && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="admin-profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="admin-modal-close"
              onClick={() => setSelectedUser(null)}
              aria-label="Close profile"
            >
              <X size={21} />
            </button>

            <div className="admin-profile-modal-top">
              {selectedUser.profilePicture ? (
                <button
                  type="button"
                  className="admin-user-avatar admin-user-avatar-button admin-profile-modal-avatar"
                  onClick={() => setSelectedImage(selectedUser.profilePicture)}
                  aria-label="View large profile picture"
                >
                  <img
                    src={selectedUser.profilePicture}
                    alt={selectedUser.name}
                  />
                </button>
              ) : (
                <div className="admin-user-avatar admin-profile-modal-avatar">
                  {getInitials(selectedUser.name)}
                </div>
              )}

              <div>
                <h2>{selectedUser.name}</h2>
                <p>{selectedUser.email}</p>
                <span className="profile-role">
                  {selectedUser.role === 'admin' ? 'Administrator' : 'User'}
                </span>
              </div>
            </div>

            <div className="admin-profile-details">
              <div>
                <span>Full Name</span>
                <strong>{selectedUser.name}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{selectedUser.email}</strong>
              </div>

              <div>
                <span>Account Role</span>
                <strong>{selectedUser.role}</strong>
              </div>

              <div>
                <span>Joined</span>
                <strong>{formatDate(selectedUser.createdAt)}</strong>
              </div>

              <div>
                <span>Total Invoices</span>
                <strong>{selectedUser.invoiceCount}</strong>
              </div>

              <div>
                <span>Total Billed</span>
                <strong>{money(selectedUser.revenue)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedImage && (
        <div
          className="admin-modal-overlay admin-image-overlay"
          onClick={() => setSelectedImage('')}
        >
          <div
            className="admin-image-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="admin-modal-close"
              onClick={() => setSelectedImage('')}
              aria-label="Close image"
            >
              <X size={21} />
            </button>

            <div className="admin-large-image-circle">
              <img src={selectedImage} alt="User profile" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
