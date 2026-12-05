import { useCallback, useEffect, useState } from 'react';
import { Star, Store, Users } from 'lucide-react';
import StatCard from '../../components/StatCard';
import SearchBar from '../../components/SearchBar';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import RatingStars from '../../components/RatingStars';
import LoadingSpinner from '../../components/LoadingSpinner';
import * as ownerService from '../../services/ownerService';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDate, formatRating } from '../../utils/formatters';

export default function OwnerDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [dashLoading, setDashLoading] = useState(true);
  const [ratingsLoading, setRatingsLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setDashLoading(true);
      setError('');
      try {
        const data = await ownerService.getOwnerDashboard();
        if (active) setDashboard(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load owner dashboard');
      } finally {
        if (active) setDashLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const loadRatings = useCallback(async () => {
    setRatingsLoading(true);
    try {
      const data = await ownerService.getOwnerRatings({
        search: debouncedSearch,
        sortBy,
        order,
        page,
        limit: 10,
      });
      setRatings(data.ratings || []);
      setPagination(data.pagination || null);
    } catch (err) {
      setError(err.message || 'Failed to load ratings');
    } finally {
      setRatingsLoading(false);
    }
  }, [debouncedSearch, sortBy, order, page]);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  const handleSort = (colKey, nextOrder) => {
    setSortBy(colKey);
    setOrder(nextOrder);
    setPage(1);
  };

  if (dashLoading) {
    return <LoadingSpinner label="Loading store owner dashboard..." />;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const stores = dashboard?.stores || [];
  const primaryStore = dashboard?.primaryStore;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">
            {primaryStore ? primaryStore.name : 'Store Owner Dashboard'}
          </h2>
          <p className="page-subtitle">
            {primaryStore
              ? primaryStore.address
              : 'Track customer ratings and store performance.'}
          </p>
        </div>
      </div>

      {stores.length === 0 && (
        <div className="alert alert-info">
          No store is currently assigned to your account. Please contact an administrator.
        </div>
      )}

      <div className="stats-grid">
        <StatCard
          label="Average Rating"
          value={
            dashboard?.averageRating !== null &&
            dashboard?.averageRating !== undefined
              ? formatRating(dashboard.averageRating)
              : 'No ratings yet'
          }
          hint="Calculated dynamically from customer ratings"
          icon={Star}
          tone="warning"
        />
        <StatCard
          label="Total Ratings"
          value={dashboard?.totalRatings ?? 0}
          hint="Customers who rated your store"
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Assigned Stores"
          value={stores.length}
          hint={
            stores.length > 1
              ? 'Aggregated across your stores'
              : 'Owned store count'
          }
          icon={Store}
          tone="success"
        />
      </div>

      {stores.length > 1 && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <div className="card-header">
            <h3 className="card-title">Your Stores</h3>
          </div>
          <Table
            data={stores}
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

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Customer Ratings</h3>
        </div>

        <div className="toolbar">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by customer name or email..."
            ariaLabel="Search rating users"
          />
        </div>

        <Table
          data={ratings}
          loading={ratingsLoading}
          sortBy={sortBy}
          order={order}
          onSort={handleSort}
          emptyMessage="No customer ratings have been submitted for your store yet."
          columns={[
            {
              key: 'userName',
              label: 'User Name',
              sortable: true,
              render: (row) => (
                <span style={{ fontWeight: 600 }}>{row.userName}</span>
              ),
            },
            { key: 'userEmail', label: 'Email', sortable: true },
            ...(stores.length > 1
              ? [{ key: 'storeName', label: 'Store' }]
              : []),
            {
              key: 'rating',
              label: 'Rating',
              sortable: true,
              render: (row) => <RatingStars rating={row.rating} />,
            },
            {
              key: 'createdAt',
              label: 'Submitted Date',
              sortable: true,
              render: (row) => formatDate(row.submittedAt || row.createdAt),
            },
          ]}
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </div>
  );
}
