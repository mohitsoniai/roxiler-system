import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus } from 'lucide-react';
import FilterPanel from '../../components/FilterPanel';
import Table from '../../components/Table';
import Pagination from '../../components/Pagination';
import AddUserModal from '../../components/AddUserModal';
import * as adminService from '../../services/adminService';
import { useDebounce } from '../../hooks/useDebounce';
import { formatRoleLabel, getRoleBadgeClass } from '../../utils/formatters';

const INITIAL_FILTERS = {
  name: '',
  email: '',
  address: '',
  role: '',
};

export default function AdminUsersPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const debouncedFilters = useDebounce(filters, 300);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminService.listUsers({
        ...debouncedFilters,
        sortBy,
        order,
        page,
        limit: 10,
      });
      setUsers(result.users || []);
      setPagination(result.pagination || null);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [debouncedFilters, sortBy, order, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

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
          <h2 className="page-title">Users Directory</h2>
          <p className="page-subtitle">
            Filter, sort, inspect, and create users across all roles.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setAddModalOpen(true)}
        >
          <Plus size={16} />
          Add User
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <FilterPanel
            values={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            fields={[
              { name: 'name', label: 'Name', placeholder: 'Filter by name...' },
              { name: 'email', label: 'Email', placeholder: 'Filter by email...' },
              { name: 'address', label: 'Address', placeholder: 'Filter by address...' },
              {
                name: 'role',
                label: 'Role',
                type: 'select',
                options: [
                  { value: '', label: 'All Roles' },
                  { value: 'ADMIN', label: 'Administrator' },
                  { value: 'USER', label: 'Normal User' },
                  { value: 'STORE_OWNER', label: 'Store Owner' },
                ],
              },
            ]}
          />
        </div>

        <Table
          data={users}
          loading={loading}
          error={error}
          sortBy={sortBy}
          order={order}
          onSort={handleSort}
          emptyMessage="No users match the current filters."
          columns={[
            {
              key: 'name',
              label: 'Name',
              sortable: true,
              render: (row) => <span style={{ fontWeight: 600 }}>{row.name}</span>,
            },
            { key: 'email', label: 'Email', sortable: true },
            { key: 'address', label: 'Address', sortable: true },
            {
              key: 'role',
              label: 'Role',
              sortable: true,
              render: (row) => (
                <span className={getRoleBadgeClass(row.role)}>
                  {formatRoleLabel(row.role)}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <Link
                  to={`/admin/users/${row.id}`}
                  className="btn btn-secondary btn-sm"
                >
                  <Eye size={14} />
                  Details
                </Link>
              ),
            },
          ]}
        />

        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <AddUserModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSuccess={fetchUsers}
      />
    </div>
  );
}
