import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { employeeService } from '../services/api';
import toast from 'react-hot-toast';

const EmployeeContext = createContext();

const initialState = {
  employees: [],
  selectedEmployee: null,
  stats: null,
  loading: false,
  statsLoading: false,
  pagination: { currentPage: 1, totalPages: 1, totalEmployees: 0, hasNext: false, hasPrev: false },
  filters: { search: '', department: '', status: '', employmentType: '', sortBy: 'createdAt', sortOrder: 'desc', page: 1, limit: 10 }
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'SET_STATS_LOADING': return { ...state, statsLoading: action.payload };
    case 'SET_EMPLOYEES': return { ...state, employees: action.payload.data, pagination: action.payload.pagination, loading: false };
    case 'SET_SELECTED': return { ...state, selectedEmployee: action.payload };
    case 'SET_STATS': return { ...state, stats: action.payload, statsLoading: false };
    case 'SET_FILTERS': return { ...state, filters: { ...state.filters, ...action.payload, page: 1 } };
    case 'SET_PAGE': return { ...state, filters: { ...state.filters, page: action.payload } };
    default: return state;
  }
}

export function EmployeeProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const fetchEmployees = useCallback(async (filters = state.filters) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const res = await employeeService.getAll(filters);
      dispatch({ type: 'SET_EMPLOYEES', payload: res });
    } catch (err) {
      toast.error(err.message);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [state.filters]);

  const fetchStats = useCallback(async () => {
    dispatch({ type: 'SET_STATS_LOADING', payload: true });
    try {
      const res = await employeeService.getStats();
      dispatch({ type: 'SET_STATS', payload: res.data });
    } catch (err) {
      dispatch({ type: 'SET_STATS_LOADING', payload: false });
    }
  }, []);

  const createEmployee = async (data) => {
    const toastId = toast.loading('Creating employee...');
    try {
      await employeeService.create(data);
      toast.success('Employee created successfully!', { id: toastId });
      await fetchEmployees();
      await fetchStats();
      return true;
    } catch (err) {
      toast.error(err.message, { id: toastId });
      return false;
    }
  };

  const updateEmployee = async (id, data) => {
    const toastId = toast.loading('Updating employee...');
    try {
      await employeeService.update(id, data);
      toast.success('Employee updated successfully!', { id: toastId });
      await fetchEmployees();
      await fetchStats();
      return true;
    } catch (err) {
      toast.error(err.message, { id: toastId });
      return false;
    }
  };

  const deleteEmployee = async (id) => {
    const toastId = toast.loading('Deleting employee...');
    try {
      await employeeService.delete(id);
      toast.success('Employee deleted successfully!', { id: toastId });
      await fetchEmployees();
      await fetchStats();
      return true;
    } catch (err) {
      toast.error(err.message, { id: toastId });
      return false;
    }
  };

  const setFilters = (filters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  };

  const setPage = (page) => {
    dispatch({ type: 'SET_PAGE', payload: page });
  };

  const setSelected = (employee) => {
    dispatch({ type: 'SET_SELECTED', payload: employee });
  };

  return (
    <EmployeeContext.Provider value={{
      ...state,
      fetchEmployees,
      fetchStats,
      createEmployee,
      updateEmployee,
      deleteEmployee,
      setFilters,
      setPage,
      setSelected
    }}>
      {children}
    </EmployeeContext.Provider>
  );
}

export const useEmployees = () => {
  const context = useContext(EmployeeContext);
  if (!context) throw new Error('useEmployees must be used within EmployeeProvider');
  return context;
};
