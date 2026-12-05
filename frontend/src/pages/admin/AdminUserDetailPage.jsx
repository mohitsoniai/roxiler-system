import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import RatingStars from '../../components/RatingStars';
import Table from '../../components/Table';
import * as adminService from '../../services/adminService';
import {
  formatDate,
  formatRoleLabel,
  getRoleBadgeClass,
} from '../../utils/formatters';

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchUser = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await adminService.getUserById(id);
        if (active) setUser(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load user details');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchUser();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Loading user details..." />;
  }

  if (error) {
    return (
      <div>
        <div className="alert alert-error">{error}</div>
        <Link to="/admin/users" className="btn btn-secondary">
          <ArrowLeft size={16} />
          Back to Users
        </Link>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">{user.name}</h2>
          <p className="page-subtitle">Detailed account information</p>
        </div>
        <Link to="/admin/users" className="btn btn-secondary">
          <ArrowLeft size={16} />
          Back to Users
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="detail-grid">
          <div>
            <div className="detail-item-label">Full Name</div>
            <div className="detail-item-value">{user.name}</div>
          </div>
          <div>
            <div className="detail-item-label">Email Address</div>
            <div className="detail-item-value">{user.email}</div>
          </div>
          <div>
            <div className="detail-item-label">Role</div>
            <div className="detail-item-value">
              <span className={getRoleBadgeClass(user.role)}>
                {formatRoleLabel(user.role)}
              </span>
            </div>
          </div>
          <div>
            <div className="detail-item-label">Member Since</div>
            <div className="detail-item-value">{formatDate(user.createdAt)}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <div className="detail-item-label">Address</div>
            <div className="detail-item-value">{user.address}</div>
          </div>

          {user.role === 'STORE_OWNER' && (
            <div>
              <div className="detail-item-label">Overall Store Rating</div>
              <div className="detail-item-value">
                <RatingStars
                  rating={user.storeRating}
                  totalRatings={user.totalStoreRatings}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {user.role === 'STORE_OWNER' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Owned Stores</h3>
          </div>
          <Table
            data={user.stores || []}
            emptyMessage="This store owner does not have any assigned stores yet."
            columns={[
              {
                key: 'name',
                label: 'Store Name',
                render: (row) => <span style={{ fontWeight: 600 }}>{row.name}</span>,
              },
              { key: 'email', label: 'Email' },
              { key: 'address', label: 'Address' },
              {
                key: 'averageRating',
                label: 'Average Rating',
                render: (row) => (
                  <RatingStars
                    rating={row.averageRating}
                    totalRatings={row.totalRatings}
                  />
                ),
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}
