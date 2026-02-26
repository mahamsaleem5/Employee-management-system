import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { employeeService } from '../services/api';
import { useEmployees } from '../context/EmployeeContext';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9'];

function InfoItem({ label, value }) {
  return (
    <div className="info-item">
      <label>{label}</label>
      <p>{value || '—'}</p>
    </div>
  );
}

function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deleteEmployee } = useEmployees();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const colorIdx = Math.abs(id.charCodeAt(0) % COLORS.length);

  useEffect(() => {
    employeeService.getById(id)
      .then(res => setEmployee(res.data))
      .catch(() => navigate('/employees'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    const ok = await deleteEmployee(id);
    if (ok) navigate('/employees');
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!employee) return null;

  const yearsOfService = Math.floor((new Date() - new Date(employee.startDate)) / (1000 * 60 * 60 * 24 * 365));

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Employee Details</h2>
          <div className="breadcrumb">
            <Link to="/employees">Employees</Link> / {employee.firstName} {employee.lastName}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to={`/employees/${id}/edit`} className="btn btn-success">✏️ Edit</Link>
          <button className="btn btn-danger" onClick={() => setDeleteModal(true)}>🗑️ Delete</button>
        </div>
      </div>

      <div className="detail-grid">
        {/* Profile Card */}
        <div className="card profile-card">
          <div className="profile-avatar" style={{ background: COLORS[colorIdx] }}>
            {employee.firstName[0]}{employee.lastName[0]}
          </div>
          <div className="profile-name">{employee.firstName} {employee.lastName}</div>
          <div className="profile-role">{employee.role}</div>
          <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className={`badge badge-${employee.status.toLowerCase().replace(' ', '-')}`}>{employee.status}</span>
            <span className={`badge badge-${employee.department.toLowerCase()}`}>{employee.department}</span>
          </div>

          <div style={{ width: '100%', borderTop: '1px solid var(--border)', marginTop: 24, paddingTop: 24 }}>
            <div className="info-grid" style={{ textAlign: 'left' }}>
              <InfoItem label="Email" value={employee.email} />
              <InfoItem label="Phone" value={employee.phone} />
              <InfoItem label="Employment Type" value={employee.employmentType} />
              <InfoItem label="Years of Service" value={`${yearsOfService} year${yearsOfService !== 1 ? 's' : ''}`} />
            </div>
          </div>

          {employee.skills?.length > 0 && (
            <div style={{ width: '100%', marginTop: 20 }}>
              <label style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', display: 'block', marginBottom: 10 }}>Skills</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {employee.skills.map(skill => (
                  <span key={skill} className="badge" style={{ background: '#eff6ff', color: '#2563eb' }}>{skill}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Job Info */}
          <div className="card">
            <div className="card-header"><span className="card-title">💼 Job Information</span></div>
            <div className="card-body">
              <div className="info-grid">
                <InfoItem label="Role / Title" value={employee.role} />
                <InfoItem label="Department" value={employee.department} />
                <InfoItem label="Annual Salary" value={`$${employee.salary.toLocaleString()}`} />
                <InfoItem label="Employment Type" value={employee.employmentType} />
                <InfoItem label="Start Date" value={new Date(employee.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
                <InfoItem label="Status" value={employee.status} />
              </div>
            </div>
          </div>

          {/* Address */}
          {(employee.address?.city || employee.address?.country) && (
            <div className="card">
              <div className="card-header"><span className="card-title">📍 Address</span></div>
              <div className="card-body">
                <div className="info-grid">
                  <InfoItem label="Street" value={employee.address.street} />
                  <InfoItem label="City" value={employee.address.city} />
                  <InfoItem label="State" value={employee.address.state} />
                  <InfoItem label="Country" value={employee.address.country} />
                  <InfoItem label="ZIP Code" value={employee.address.zipCode} />
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {employee.notes && (
            <div className="card">
              <div className="card-header"><span className="card-title">📝 Notes</span></div>
              <div className="card-body">
                <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6 }}>{employee.notes}</p>
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="card">
            <div className="card-header"><span className="card-title">🕐 Record Info</span></div>
            <div className="card-body">
              <div className="info-grid">
                <InfoItem label="Employee ID" value={employee._id} />
                <InfoItem label="Created" value={new Date(employee.createdAt).toLocaleString()} />
                <InfoItem label="Last Updated" value={new Date(employee.updatedAt).toLocaleString()} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>🗑️ Delete Employee</h3>
            <p>
              Are you sure you want to delete <strong>{employee.firstName} {employee.lastName}</strong>?
              This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete Employee</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeDetail;
