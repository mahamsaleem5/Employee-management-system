import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useEmployees } from '../context/EmployeeContext';
import { employeeService } from '../services/api';

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Design', 'Legal', 'Other'];
const EMP_TYPES = ['Full-time', 'Part-time', 'Contract', 'Intern'];
const STATUSES = ['Active', 'Inactive', 'On Leave'];

const initialForm = {
  firstName: '', lastName: '', email: '', phone: '', role: '',
  department: '', salary: '', employmentType: 'Full-time', status: 'Active',
  startDate: '', notes: '',
  address: { street: '', city: '', state: '', country: '', zipCode: '' },
  skills: ''
};

function validate(form) {
  const errors = {};
  if (!form.firstName.trim()) errors.firstName = 'First name is required';
  else if (form.firstName.length < 2) errors.firstName = 'At least 2 characters';

  if (!form.lastName.trim()) errors.lastName = 'Last name is required';
  else if (form.lastName.length < 2) errors.lastName = 'At least 2 characters';

  if (!form.email.trim()) errors.email = 'Email is required';
  else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(form.email)) errors.email = 'Invalid email address';

  if (!form.phone.trim()) errors.phone = 'Phone number is required';

  if (!form.role.trim()) errors.role = 'Role is required';

  if (!form.department) errors.department = 'Department is required';

  if (!form.salary) errors.salary = 'Salary is required';
  else if (isNaN(form.salary) || Number(form.salary) < 0) errors.salary = 'Enter a valid salary';

  if (!form.startDate) errors.startDate = 'Start date is required';

  return errors;
}

function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { createEmployee, updateEmployee } = useEmployees();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (isEdit) {
      setFetching(true);
      employeeService.getById(id)
        .then(res => {
          const emp = res.data;
          setForm({
            firstName: emp.firstName || '',
            lastName: emp.lastName || '',
            email: emp.email || '',
            phone: emp.phone || '',
            role: emp.role || '',
            department: emp.department || '',
            salary: emp.salary || '',
            employmentType: emp.employmentType || 'Full-time',
            status: emp.status || 'Active',
            startDate: emp.startDate ? emp.startDate.split('T')[0] : '',
            notes: emp.notes || '',
            address: emp.address || { street: '', city: '', state: '', country: '', zipCode: '' },
            skills: (emp.skills || []).join(', ')
          });
        })
        .catch(() => navigate('/employees'))
        .finally(() => setFetching(false));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const key = name.replace('address.', '');
      setForm(prev => ({ ...prev, address: { ...prev.address, [key]: value } }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);
    const payload = {
      ...form,
      salary: Number(form.salary),
      skills: form.skills ? form.skills.split(',').map(s => s.trim()).filter(Boolean) : []
    };

    const ok = isEdit ? await updateEmployee(id, payload) : await createEmployee(payload);
    setLoading(false);
    if (ok) navigate('/employees');
  };

  if (fetching) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h2>{isEdit ? 'Edit Employee' : 'Add New Employee'}</h2>
          <div className="breadcrumb">
            <Link to="/employees">Employees</Link> / {isEdit ? 'Edit' : 'New'}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Personal Info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><span className="card-title">👤 Personal Information</span></div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label>First Name <span className="required">*</span></label>
                <input
                  className={`form-control${errors.firstName ? ' error' : ''}`}
                  name="firstName" value={form.firstName} onChange={handleChange}
                  placeholder="John"
                />
                {errors.firstName && <span className="error-msg">⚠ {errors.firstName}</span>}
              </div>

              <div className="form-group">
                <label>Last Name <span className="required">*</span></label>
                <input
                  className={`form-control${errors.lastName ? ' error' : ''}`}
                  name="lastName" value={form.lastName} onChange={handleChange}
                  placeholder="Doe"
                />
                {errors.lastName && <span className="error-msg">⚠ {errors.lastName}</span>}
              </div>

              <div className="form-group">
                <label>Email Address <span className="required">*</span></label>
                <input
                  type="email"
                  className={`form-control${errors.email ? ' error' : ''}`}
                  name="email" value={form.email} onChange={handleChange}
                  placeholder="john.doe@company.com"
                />
                {errors.email && <span className="error-msg">⚠ {errors.email}</span>}
              </div>

              <div className="form-group">
                <label>Phone Number <span className="required">*</span></label>
                <input
                  className={`form-control${errors.phone ? ' error' : ''}`}
                  name="phone" value={form.phone} onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                />
                {errors.phone && <span className="error-msg">⚠ {errors.phone}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Job Info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><span className="card-title">💼 Job Information</span></div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group">
                <label>Job Title / Role <span className="required">*</span></label>
                <input
                  className={`form-control${errors.role ? ' error' : ''}`}
                  name="role" value={form.role} onChange={handleChange}
                  placeholder="Senior Developer"
                />
                {errors.role && <span className="error-msg">⚠ {errors.role}</span>}
              </div>

              <div className="form-group">
                <label>Department <span className="required">*</span></label>
                <select
                  className={`form-control${errors.department ? ' error' : ''}`}
                  name="department" value={form.department} onChange={handleChange}
                >
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                {errors.department && <span className="error-msg">⚠ {errors.department}</span>}
              </div>

              <div className="form-group">
                <label>Annual Salary ($) <span className="required">*</span></label>
                <input
                  type="number"
                  className={`form-control${errors.salary ? ' error' : ''}`}
                  name="salary" value={form.salary} onChange={handleChange}
                  placeholder="75000" min="0"
                />
                {errors.salary && <span className="error-msg">⚠ {errors.salary}</span>}
              </div>

              <div className="form-group">
                <label>Employment Type</label>
                <select className="form-control" name="employmentType" value={form.employmentType} onChange={handleChange}>
                  {EMP_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select className="form-control" name="status" value={form.status} onChange={handleChange}>
                  {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label>Start Date <span className="required">*</span></label>
                <input
                  type="date"
                  className={`form-control${errors.startDate ? ' error' : ''}`}
                  name="startDate" value={form.startDate} onChange={handleChange}
                />
                {errors.startDate && <span className="error-msg">⚠ {errors.startDate}</span>}
              </div>

              <div className="form-group full-width">
                <label>Skills <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(comma separated)</span></label>
                <input
                  className="form-control"
                  name="skills" value={form.skills} onChange={handleChange}
                  placeholder="JavaScript, React, Node.js, MongoDB"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header"><span className="card-title">📍 Address (Optional)</span></div>
          <div className="card-body">
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Street Address</label>
                <input className="form-control" name="address.street" value={form.address.street} onChange={handleChange} placeholder="123 Main St" />
              </div>
              <div className="form-group">
                <label>City</label>
                <input className="form-control" name="address.city" value={form.address.city} onChange={handleChange} placeholder="New York" />
              </div>
              <div className="form-group">
                <label>State / Province</label>
                <input className="form-control" name="address.state" value={form.address.state} onChange={handleChange} placeholder="NY" />
              </div>
              <div className="form-group">
                <label>Country</label>
                <input className="form-control" name="address.country" value={form.address.country} onChange={handleChange} placeholder="United States" />
              </div>
              <div className="form-group">
                <label>ZIP / Postal Code</label>
                <input className="form-control" name="address.zipCode" value={form.address.zipCode} onChange={handleChange} placeholder="10001" />
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header"><span className="card-title">📝 Notes (Optional)</span></div>
          <div className="card-body">
            <textarea
              className="form-control"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={4}
              placeholder="Any additional notes about the employee..."
              maxLength={500}
              style={{ resize: 'vertical' }}
            />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, textAlign: 'right' }}>
              {form.notes.length}/500
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <Link to="/employees" className="btn btn-secondary btn-lg">Cancel</Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? '⏳ Saving...' : isEdit ? '✅ Update Employee' : '➕ Add Employee'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EmployeeForm;
