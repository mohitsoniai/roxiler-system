import { useCallback, useEffect, useState } from 'react';
import SearchBar from '../../components/SearchBar';
import FilterPanel from '../../components/FilterPanel';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import RatingStars from '../../components/RatingStars';
import RateStoreModal from '../../components/RateStoreModal';
import * as storeService from '../../services/storeService';
import { useDebounce } from '../../hooks/useDebounce';

const INITIAL_FILTERS = {
  name: '',
  address: '',
};

export default function UserStoresPage() {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('asc');
  const [page, setPage] = useState(1);

  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStore, setSelectedStore] = useState(null);

  const debouncedSearch = useDebounce(search, 300);
  const debouncedFilters = useDebounce(filters, 300);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await storeService.listStores({
        search: debouncedSearch,
        ...debouncedFilters,
        sortBy,
        order,
        page,
        limit: 10,
      });
      setStores(result.stores || []);
      setPagination(result.pagination || null);
    } catch (err) {
      setError(err.message || 'Failed to load stores');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, debouncedFilters, sortBy, order, page]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (colKey, nextOrder) => {
    setSortBy(colKey);
    setOrder(nextOrder);
    setPage(1);
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
  };

  const handleReset = () => {
    setSearch('');
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Registered Stores</h2>
          <p className="page-subtitle">
            Search stores by name or address, submit a 1–5 rating, or update your rating.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Quick search by store name or address..."
            ariaLabel="Search stores by name or address"
          />

          <FilterPanel
            values={filters}
            onChange={handleFilterChange}
            onReset={handleReset}
            fields={[
              { name: 'name', label: 'Store Name', placeholder: 'Filter by name...' },
              { name: 'address', label: 'Address', placeholder: 'Filter by address...' },
            ]}
          />
        </div>

        <Table
          data={stores}
          loading={loading}
          error={error}
          sortBy={sortBy}
          order={order}
          onSort={handleSort}
          emptyMessage="No stores match your search criteria."
          columns={[
            {
              key: 'name',
              label: 'Store Name',
              sortable: true,
              render: (row) => <span style={{ fontWeight: 600 }}>{row.name}</span>,
            },
            { key: 'address', label: 'Address', sortable: true },
            {
              key: 'averageRating',
              sortKey: 'rating',
              label: 'Overall Rating',
              sortable: true,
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

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <RateStoreModal
        store={selectedStore}
        onClose={() => setSelectedStore(null)}
        onRated={fetchStores}
      />
    </div>
  );
}
