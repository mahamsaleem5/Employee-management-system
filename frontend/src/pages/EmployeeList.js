import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useEmployees } from '../context/EmployeeContext';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9', '#ec4899', '#14b8a6', '#f97316'];

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Design', 'Legal', 'Other'];

function EmployeeList() {
  const { employees, loading, pagination, filters, fetchEmployees, deleteEmployee, setFilters, setPage } = useEmployees();
  const [deleteModal, setDeleteModal] = useState(null);
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchEmployees(filters);
  }, [filters]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({ search: searchInput });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleDelete = async () => {
    if (!deleteModal) return;
    const ok = await deleteEmployee(deleteModal._id);
    if (ok) setDeleteModal(null);
  };

  const handleSort = (col) => {
    setFilters({
      sortBy: col,
      sortOrder: filters.sortBy === col && filters.sortOrder === 'asc' ? 'desc' : 'asc'
    });
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    setSelectedIds(selectedIds.length === employees.length ? [] : employees.map(e => e._id));
  };

  const SortIcon = ({ col }) => {
    if (filters.sortBy !== col) return <span style={{ opacity: 0.3 }}>↕</span>;
    return <span>{filters.sortOrder === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h2>All Employees</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            {pagination.totalEmployees} total employees
          </p>
        </div>
        <Link to="/employees/new" className="btn btn-primary">
          <span>➕</span> Add Employee
        </Link>
      </div>

      {/* Table Card */}
      <div className="card">
        {/* Filters */}
        <div className="filters-bar">
          <div className="search-box">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              className="form-control"
              placeholder="Search employees..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
          </div>
          <select className="select-filter" value={filters.department || ''} onChange={e => setFilters({ department: e.target.value })}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="select-filter" value={filters.status || ''} onChange={e => setFilters({ status: e.target.value })}>
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="On Leave">On Leave</option>
          </select>
          <select className="select-filter" value={filters.employmentType || ''} onChange={e => setFilters({ employmentType: e.target.value })}>
            <option value="">All Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Intern">Intern</option>
          </select>
          {(filters.department || filters.status || filters.employmentType || filters.search) && (
            <button className="btn btn-secondary btn-sm" onClick={() => {
              setFilters({ department: '', status: '', employmentType: '', search: '' });
              setSearchInput('');
            }}>
              Clear Filters
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : employees.length === 0 ? (
          <div className="empty-state">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h3>No employees found</h3>
            <p>Try adjusting your filters or add a new employee</p>
            <Link to="/employees/new" className="btn btn-primary" style={{ marginTop: 16 }}>Add Employee</Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th><input type="checkbox" checked={selectedIds.length === employees.length} onChange={toggleAll} /></th>
                  <th className="sortable" onClick={() => handleSort('firstName')}>
                    Employee <SortIcon col="firstName" />
                  </th>
                  <th className="sortable" onClick={() => handleSort('role')}>Role <SortIcon col="role" /></th>
                  <th className="sortable" onClick={() => handleSort('department')}>Department <SortIcon col="department" /></th>
                  <th className="sortable" onClick={() => handleSort('status')}>Status <SortIcon col="status" /></th>
                  <th>Type</th>
                  <th className="sortable" onClick={() => handleSort('salary')}>Salary <SortIcon col="salary" /></th>
                  <th className="sortable" onClick={() => handleSort('startDate')}>Start Date <SortIcon col="startDate" /></th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp, i) => (
                  <tr key={emp._id}>
                    <td><input type="checkbox" checked={selectedIds.includes(emp._id)} onChange={() => toggleSelect(emp._id)} /></td>
                    <td>
                      <div className="emp-info">
                        <div className="emp-avatar" style={{ background: COLORS[i % COLORS.length] }}>
                          {emp.firstName[0]}{emp.lastName[0]}
                        </div>
                        <div>
                          <div className="emp-name">{emp.firstName} {emp.lastName}</div>
                          <div className="emp-email">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{emp.role}</td>
                    <td><span className={`badge badge-${emp.department.toLowerCase()}`}>{emp.department}</span></td>
                    <td><span className={`badge badge-${emp.status.toLowerCase().replace(' ', '-')}`}>{emp.status}</span></td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{emp.employmentType}</td>
                    <td style={{ fontWeight: 700 }}>${emp.salary.toLocaleString()}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                      {new Date(emp.startDate).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="td-actions">
                        <Link to={`/employees/${emp._id}`} className="btn btn-secondary btn-sm">View</Link>
                        <Link to={`/employees/${emp._id}/edit`} className="btn btn-success btn-sm">Edit</Link>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal(emp)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && employees.length > 0 && (
          <div className="pagination">
            <div className="pagination-info">
              Showing {(pagination.currentPage - 1) * 10 + 1}–{Math.min(pagination.currentPage * 10, pagination.totalEmployees)} of {pagination.totalEmployees} employees
            </div>
            <div className="pagination-buttons">
              <button className="page-btn" disabled={!pagination.hasPrev} onClick={() => setPage(pagination.currentPage - 1)}>←</button>
              {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`page-btn${p === pagination.currentPage ? ' active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button className="page-btn" disabled={!pagination.hasNext} onClick={() => setPage(pagination.currentPage + 1)}>→</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>🗑️ Delete Employee</h3>
            <p>
              Are you sure you want to delete <strong>{deleteModal.firstName} {deleteModal.lastName}</strong>?
              This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete Employee</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeList;
