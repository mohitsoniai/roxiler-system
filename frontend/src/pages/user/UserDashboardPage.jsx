import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Store } from 'lucide-react';
import StatCard from '../../components/StatCard';
import Table from '../../components/Table';
import RatingStars from '../../components/RatingStars';
import LoadingSpinner from '../../components/LoadingSpinner';
import RateStoreModal from '../../components/RateStoreModal';
import * as storeService from '../../services/storeService';
import { useAuth } from '../../hooks/useAuth';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [totalStores, setTotalStores] = useState(0);
  const [myRatings, setMyRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStore, setSelectedStore] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [storesData, myRatingsData] = await Promise.all([
        storeService.listStores({ limit: 5, sortBy: 'rating', order: 'desc' }),
        storeService.getMyRatings(),
      ]);
      setStores(storesData.stores || []);
      setTotalStores(storesData.pagination?.total ?? 0);
      setMyRatings(myRatingsData || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const myAvgRating =
    myRatings.length > 0
      ? (
          myRatings.reduce((sum, item) => sum + item.rating, 0) /
          myRatings.length
        ).toFixed(1)
      : '—';

  if (loading) {
    return <LoadingSpinner label="Loading your dashboard..." />;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Welcome, {user?.name}</h2>
          <p className="page-subtitle">
            Discover registered stores and manage your submitted ratings.
          </p>
        </div>
        <Link to="/user/stores" className="btn btn-primary">
          Browse All Stores
          <ArrowRight size={16} />
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Registered Stores"
          value={totalStores}
          hint="Available to review"
          icon={Store}
          tone="primary"
        />
        <StatCard
          label="Stores You Rated"
          value={myRatings.length}
          hint="Your submitted store reviews"
          icon={Star}
          tone="warning"
        />
        <StatCard
          label="Your Average Given"
          value={myRatings.length ? `${myAvgRating} / 5` : '—'}
          hint="Across stores you rated"
          icon={Star}
          tone="success"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Top Rated Stores</h3>
          <Link to="/user/stores" className="btn btn-ghost btn-sm">
            Search &amp; Rate All
          </Link>
        </div>

        <Table
          data={stores}
          emptyMessage="No stores available yet."
          columns={[
            {
              key: 'name',
              label: 'Store Name',
              render: (row) => <span style={{ fontWeight: 600 }}>{row.name}</span>,
            },
            { key: 'address', label: 'Address' },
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
            {
              key: 'myRating',
              label: 'My Rating',
              render: (row) =>
                row.myRating ? (
                  <span className="badge badge-success">
                    {row.myRating.rating} / 5
                  </span>
                ) : (
                  <span className="badge badge-muted">Not Rated</span>
                ),
            },
            {
              key: 'action',
              label: 'Action',
              render: (row) => (
                <button
                  type="button"
                  className={`btn btn-sm ${
                    row.myRating ? 'btn-secondary' : 'btn-primary'
                  }`}
                  onClick={() => setSelectedStore(row)}
                >
                  {row.myRating ? 'Edit' : 'Rate'}
                </button>
              ),
            },
          ]}
        />
      </div>

      <RateStoreModal
        store={selectedStore}
        onClose={() => setSelectedStore(null)}
        onRated={loadData}
      />
    </div>
  );
}
