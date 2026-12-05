import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Star, Store, Users } from 'lucide-react';
import StatCard from '../../components/StatCard';
import Table from '../../components/Table';
import RatingStars from '../../components/RatingStars';
import LoadingSpinner from '../../components/LoadingSpinner';
import AddUserModal from '../../components/AddUserModal';
import AddStoreModal from '../../components/AddStoreModal';
import * as adminService from '../../services/adminService';
import { formatRoleLabel, getRoleBadgeClass } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentStores, setRecentStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [storeModalOpen, setStoreModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, usersData, storesData] = await Promise.all([
        adminService.getStats(),
        adminService.listUsers({ limit: 5, sortBy: 'createdAt', order: 'desc' }),
        adminService.listStores({ limit: 5, sortBy: 'createdAt', order: 'desc' }),
      ]);
      setStats(statsData);
      setRecentUsers(usersData.users || []);
      setRecentStores(storesData.stores || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <LoadingSpinner label="Loading admin dashboard..." />;
  }

  if (error) {
    return (
      <div className="alert alert-error">
        {error}{' '}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ marginLeft: '10px' }}
          onClick={loadDashboard}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Admin Dashboard</h2>
          <p className="page-subtitle">
            Monitor platform activity, manage users, and register stores.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setUserModalOpen(true)}
          >
            <Plus size={16} />
            Add User
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setStoreModalOpen(true)}
          >
            <Plus size={16} />
            Add Store
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Users"
          value={stats?.totalUsers ?? 0}
          hint="Admins, Store Owners & Normal Users"
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Total Stores"
          value={stats?.totalStores ?? 0}
          hint="Registered stores on platform"
          icon={Store}
          tone="success"
        />
        <StatCard
          label="Total Ratings"
          value={stats?.totalRatings ?? 0}
          hint="Submitted customer reviews"
          icon={Star}
          tone="warning"
        />
      </div>

      <div className="two-col-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recently Added Users</h3>
            <Link to="/admin/users" className="btn btn-ghost btn-sm">
              View All
            </Link>
          </div>
          <Table
            data={recentUsers}
            emptyMessage="No users registered yet."
            columns={[
              {
                key: 'name',
                label: 'Name',
                render: (row) => (
                  <Link to={`/admin/users/${row.id}`} style={{ fontWeight: 600 }}>
                    {row.name}
                  </Link>
                ),
              },
              { key: 'email', label: 'Email' },
              {
                key: 'role',
                label: 'Role',
                render: (row) => (
                  <span className={getRoleBadgeClass(row.role)}>
                    {formatRoleLabel(row.role)}
                  </span>
                ),
              },
            ]}
          />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recently Added Stores</h3>
            <Link to="/admin/stores" className="btn btn-ghost btn-sm">
              View All
            </Link>
          </div>
          <Table
            data={recentStores}
            emptyMessage="No stores registered yet."
            columns={[
              {
                key: 'name',
                label: 'Store Name',
                render: (row) => <span style={{ fontWeight: 600 }}>{row.name}</span>,
              },
              { key: 'email', label: 'Email' },
              {
                key: 'averageRating',
                label: 'Overall Rating',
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
      </div>

      <AddUserModal
        isOpen={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        onSuccess={loadDashboard}
      />

      <AddStoreModal
        isOpen={storeModalOpen}
        onClose={() => setStoreModalOpen(false)}
        onSuccess={loadDashboard}
      />
    </div>
  );
}
