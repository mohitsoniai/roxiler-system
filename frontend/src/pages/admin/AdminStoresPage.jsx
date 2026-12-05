import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import FilterPanel from '../../components/FilterPanel';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import RatingStars from '../../components/RatingStars';
import AddStoreModal from '../../components/AddStoreModal';
import * as adminService from '../../services/adminService';
import { useDebounce } from '../../hooks/useDebounce';

const INITIAL_FILTERS = {
  name: '',
  email: '',
  address: '',
};

export default function AdminStoresPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [stores, setStores] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const debouncedFilters = useDebounce(filters, 300);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminService.listStores({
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
  }, [debouncedFilters, sortBy, order, page]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const handleSort = (colKey, nextOrder) => {
    setSortBy(colKey);
    setOrder(nextOrder);
    setPage(1);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Stores Directory</h2>
          <p className="page-subtitle">
            View registered stores, filter by fields, sort ratings, and add new stores.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setAddModalOpen(true)}
        >
          <Plus size={16} />
          Add Store
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <FilterPanel
            values={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            fields={[
              { name: 'name', label: 'Store Name', placeholder: 'Filter by store name...' },
              { name: 'email', label: 'Email', placeholder: 'Filter by email...' },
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
          emptyMessage="No stores match the current filters."
          columns={[
            {
              key: 'name',
              label: 'Store Name',
              sortable: true,
              render: (row) => <span style={{ fontWeight: 600 }}>{row.name}</span>,
            },
            { key: 'email', label: 'Email', sortable: true },
            { key: 'address', label: 'Address', sortable: true },
            {
              key: 'owner',
              label: 'Owner',
              render: (row) =>
                row.owner ? (
                  <span>{row.owner.name}</span>
                ) : (
                  <span className="badge badge-muted">Unassigned</span>
                ),
            },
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
          ]}
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <AddStoreModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchStores}
      />
    </div>
  );
}
