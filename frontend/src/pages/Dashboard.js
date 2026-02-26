import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useEmployees } from '../context/EmployeeContext';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9', '#ec4899', '#14b8a6', '#f97316'];

function StatCard({ icon, label, value, bg, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}>{icon}</div>
      <div className="stat-info">
        <h3>{value}</h3>
        <p>{label}</p>
        {sub && <p style={{ fontSize: '11px', marginTop: 2, opacity: 0.7 }}>{sub}</p>}
      </div>
    </div>
  );
}

function Dashboard() {
  const { stats, statsLoading, fetchStats, employees, fetchEmployees } = useEmployees();

  useEffect(() => {
    fetchStats();
    fetchEmployees({ page: 1, limit: 5, sortBy: 'createdAt', sortOrder: 'desc' });
  }, []);

  if (statsLoading) {
    return <div className="loading"><div className="spinner" /></div>;
  }

  const s = stats || {};
  const avgSalary = s.averageSalary ? `$${Math.round(s.averageSalary).toLocaleString()}` : '$0';

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Welcome Back 👋</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: 4 }}>
            Here's what's happening with your team today.
          </p>
        </div>
        <Link to="/employees/new" className="btn btn-primary">
          <span>➕</span> Add Employee
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon="👥" label="Total Employees" value={s.totalEmployees || 0} bg="#eff6ff" />
        <StatCard icon="✅" label="Active Employees" value={s.activeEmployees || 0} bg="#f0fdf4" />
        <StatCard icon="⏸️" label="Inactive / On Leave" value={s.inactiveEmployees || 0} bg="#fef2f2" />
        <StatCard icon="💰" label="Avg. Salary" value={avgSalary} bg="#fdf4ff" />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Department Breakdown */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Department Breakdown</span>
          </div>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {s.departmentBreakdown?.length ? (
              <>
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart>
                    <Pie data={s.departmentBreakdown} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={70}>
                      {s.departmentBreakdown.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v, n]} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  {s.departmentBreakdown.slice(0, 6).map((d, i) => (
                    <div key={d._id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                      <span style={{ fontSize: 12, flex: 1, color: 'var(--text-muted)' }}>{d._id}</span>
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{d.count}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <p>No data yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Bar chart */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Employees per Department</span>
          </div>
          <div className="card-body">
            {s.departmentBreakdown?.length ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={s.departmentBreakdown} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state"><p>No data yet</p></div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Employees */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Employees</span>
          <Link to="/employees" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        <div className="table-wrapper">
          {employees.length === 0 ? (
            <div className="empty-state">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <h3>No employees yet</h3>
              <p>Add your first employee to get started</p>
              <Link to="/employees/new" className="btn btn-primary" style={{ marginTop: 16 }}>Add Employee</Link>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.slice(0, 5).map((emp, i) => (
                  <tr key={emp._id}>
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
                    <td>{emp.role}</td>
                    <td>
                      <span className={`badge badge-${emp.department.toLowerCase()}`}>{emp.department}</span>
                    </td>
                    <td>
                      <span className={`badge badge-${emp.status.toLowerCase().replace(' ', '-')}`}>{emp.status}</span>
                    </td>
                    <td>${emp.salary.toLocaleString()}</td>
                    <td>
                      <Link to={`/employees/${emp._id}`} className="btn btn-secondary btn-sm">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
