
import { useEffect, useState } from 'react';
import {
    createTask,
    getTasks,
    getMembers,
    updateTask,
    deleteTask,
} from '../services/taskService';
import { useAuth } from '../context/useAuth';
import { Link } from 'react-router-dom';


function Tasks() {
    const { user } = useAuth();
    const isAdmin = user?.role?.name === 'Admin';

    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [formError, setFormError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialForm = {
        title: '',
        description: '',
        assigned_to: '',
        status_id: '1',
        priority_id: '2',
        due_date: '',
    };

    const [formData, setFormData] = useState(initialForm);

    // Fetch tasks from Laravel
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await getTasks();
            setTasks(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load tasks.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let ignore = false;

        const loadTasks = async () => {
            try {
                const response = await getTasks();

                if (!ignore) {
                    setTasks(response.data.data || []);
                    setError('');
                }
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load tasks.'
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        loadTasks();

        return () => {
            ignore = true;
        };
    }, []);

    // Open Create Task modal
    const handleOpenModal = async () => {
        setFormData(initialForm);
        setFormError('');
        setValidationErrors({});
        setEditingId(null);
        setShowModal(true);

        // Only Admin can retrieve the Member list
        if (isAdmin) {
            try {
                const response = await getMembers();
                setMembers(response.data.members || []);
            } catch (err) {
                setFormError(
                    err.response?.data?.message ||
                    'Unable to load members.'
                );
            }
        }
    };

    // Open Edit Task modal
    const handleEditTask = async (task) => {
        setFormError('');
        setValidationErrors({});
        setEditingId(task.id);

        setFormData({
            title: task.title || '',
            description: task.description || '',
            assigned_to: task.assigned_to
                ? String(task.assigned_to)
                : '',
            status_id: String(task.status_id),
            priority_id: String(task.priority_id),
            due_date: task.due_date
                ? task.due_date.slice(0, 10)
                : '',
        });

        setShowModal(true);

        // Admin needs the Member list for the Assign To dropdown
        if (isAdmin) {
            try {
                const response = await getMembers();
                setMembers(response.data.members || []);
            } catch (err) {
                setFormError(
                    err.response?.data?.message ||
                    'Unable to load members.'
                );
            }
        }
    };

    // Close modal
    const handleCloseModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData(initialForm);
        setFormError('');
        setValidationErrors({});
    };

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setValidationErrors((previous) => ({
            ...previous,
            [name]: [],
        }));
    };

    // Create new task
    // Create or Update task
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setFormError('');
        setValidationErrors({});

        const taskData = {
            title: formData.title,
            description: formData.description || null,
            status_id: Number(formData.status_id),
            priority_id: Number(formData.priority_id),
            due_date: formData.due_date || null,
        };

        // Only Admin can change the assignee
        if (isAdmin) {
            taskData.assigned_to = formData.assigned_to
                ? Number(formData.assigned_to)
                : null;
        }

        try {
            if (editingId) {
                // Update existing task
                await updateTask(editingId, taskData);
            } else {
                // Create new task
                await createTask(taskData);
            }

            handleCloseModal();
            await fetchTasks();

        } catch (err) {
            if (err.response?.status === 422) {
                setValidationErrors(err.response.data.errors || {});
                setFormError('Please check the form fields.');
            } else {
                setFormError(
                    err.response?.data?.message ||
                    (editingId
                        ? 'Unable to update task.'
                        : 'Unable to create task.')
                );
            }
        } finally {
            setSaving(false);
        }
    };

    // Delete task
    const handleDeleteTask = async (task) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${task.title}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await deleteTask(task.id);
            await fetchTasks();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete task.'
            );
        }
    };

    // Search and filter tasks
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch = task.title
            ?.toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === 'All' ||
            task.status?.name === statusFilter;

        const matchesPriority =
            priorityFilter === 'All' ||
            task.priority?.name === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'Planning':
                return 'warning';
            case 'Doing':
                return 'info';
            case 'Done':
                return 'success';
            default:
                return 'secondary';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'High':
                return 'danger';
            case 'Medium':
                return 'warning';
            case 'Low':
                return 'success';
            default:
                return 'secondary';
        }
    };

    return (
        <div className="container py-4">

            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-1">Tasks Management</h2>
                    <p className="text-muted mb-0">
                        Manage and track your tasks.
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-primary"
                        onClick={handleOpenModal}
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Create Task
                    </button>

                    <button
                        className="btn btn-outline-primary"
                        onClick={fetchTasks}
                        disabled={loading}
                    >
                        <i className="bi bi-arrow-clockwise me-2"></i>
                        Refresh
                    </button>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3">

                        <div className="col-md-4">
                            <label className="form-label">
                                Search Tasks
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by task title..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="col-md-4">
                            <label className="form-label">
                                Filter by Status
                            </label>
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All Statuses</option>
                                <option value="Planning">Planning</option>
                                <option value="Doing">Doing</option>
                                <option value="Done">Done</option>
                            </select>
                        </div>

                        <div className="col-md-4">
                            <label className="form-label">
                                Filter by Priority
                            </label>
                            <select
                                className="form-select"
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                            >
                                <option value="All">All Priorities</option>
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>

                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                    <button
                        className="btn btn-sm btn-outline-danger ms-3"
                        onClick={fetchTasks}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Task Table */}
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-white py-3">
                    <h5 className="fw-bold mb-0">
                        Task List
                        <span className="badge bg-primary ms-2">
                            {filteredTasks.length}
                        </span>
                    </h5>
                </div>

                <div className="card-body p-0">
                    {loading ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary"></div>
                            <p className="text-muted mt-2">
                                Loading tasks...
                            </p>
                        </div>
                    ) : filteredTasks.length === 0 ? (
                        <div className="text-center py-5">
                            <i className="bi bi-inbox fs-1 text-muted"></i>
                            <p className="text-muted mt-2">
                                No tasks found.
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>ID</th>
                                        <th>Task</th>
                                        <th>Creator</th>
                                        <th>Assignee</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Due Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredTasks.map((task) => (
                                        <tr key={task.id}>
                                            <td>{task.id}</td>
                                            <td>
                                                <Link
                                                    to={`/tasks/${task.id}`}
                                                    className="fw-semibold text-decoration-none"
                                                >
                                                    {task.title}
                                                </Link>
                                            </td>
                                            <td>{task.creator?.name || '-'}</td>
                                            <td>{task.assignee?.name || 'Unassigned'}</td>
                                            <td>
                                                <span className={`badge bg-${getPriorityColor(task.priority?.name)}`}>
                                                    {task.priority?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge bg-${getStatusColor(task.status?.name)}`}>
                                                    {task.status?.name || '-'}
                                                </span>
                                            </td>
                                            <td>
                                                {task.due_date
                                                    ? new Date(task.due_date).toLocaleDateString()
                                                    : '-'}
                                            </td>
                                            <td>
                                                <td>
                                                    <div className="d-flex gap-2">

                                                        <button
                                                            className="btn btn-sm btn-outline-primary"
                                                            onClick={() => handleEditTask(task)}
                                                        >
                                                            <i className="bi bi-pencil-square me-1"></i>
                                                            Edit
                                                        </button>

                                                        {isAdmin && (
                                                            <button
                                                                className="btn btn-sm btn-outline-danger"
                                                                onClick={() => handleDeleteTask(task)}
                                                            >
                                                                <i className="bi bi-trash me-1"></i>
                                                                Delete
                                                            </button>
                                                        )}

                                                    </div>
                                                </td>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Task Modal */}
            {showModal && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        onClick={handleCloseModal}
                    ></div>

                    <div
                        className="modal fade show d-block"
                        tabIndex="-1"
                        role="dialog"
                    >
                        <div className="modal-dialog modal-dialog-centered modal-lg">
                            <div className="modal-content">

                                <form onSubmit={handleSubmit}>

                                    <div className="modal-header">
                                        <h5 className="modal-title fw-bold">
                                            <i className={`bi ${editingId ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                                            {editingId ? 'Edit Task' : 'Create New Task'}
                                        </h5>

                                        <button
                                            type="button"
                                            className="btn-close"
                                            onClick={handleCloseModal}
                                        ></button>
                                    </div>

                                    <div className="modal-body">

                                        {formError && (
                                            <div className="alert alert-danger">
                                                {formError}
                                            </div>
                                        )}

                                        {/* Task Title */}
                                        <div className="mb-3">
                                            <label className="form-label">
                                                Task Title *
                                            </label>
                                            <input
                                                type="text"
                                                name="title"
                                                className={`form-control ${validationErrors.title ? 'is-invalid' : ''}`}
                                                placeholder="Enter task title"
                                                value={formData.title}
                                                onChange={handleChange}
                                                required
                                            />
                                            {validationErrors.title && (
                                                <div className="invalid-feedback">
                                                    {validationErrors.title[0]}
                                                </div>
                                            )}
                                        </div>

                                        {/* Description */}
                                        <div className="mb-3">
                                            <label className="form-label">
                                                Description
                                            </label>
                                            <textarea
                                                name="description"
                                                className="form-control"
                                                rows="3"
                                                placeholder="Enter task description"
                                                value={formData.description}
                                                onChange={handleChange}
                                            ></textarea>
                                        </div>

                                        {/* Admin-only Assignee */}
                                        {isAdmin && (
                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Assign To
                                                </label>
                                                <select
                                                    name="assigned_to"
                                                    className={`form-select ${validationErrors.assigned_to ? 'is-invalid' : ''}`}
                                                    value={formData.assigned_to}
                                                    onChange={handleChange}
                                                >
                                                    <option value="">
                                                        Unassigned
                                                    </option>

                                                    {members.map((member) => (
                                                        <option
                                                            key={member.id}
                                                            value={member.id}
                                                        >
                                                            {member.name} ({member.email})
                                                        </option>
                                                    ))}
                                                </select>

                                                {validationErrors.assigned_to && (
                                                    <div className="invalid-feedback">
                                                        {validationErrors.assigned_to[0]}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {!isAdmin && (
                                            <div className="alert alert-info">
                                                <i className="bi bi-info-circle me-2"></i>
                                                This task will automatically be assigned to you.
                                            </div>
                                        )}

                                        <div className="row">

                                            {/* Status */}
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">
                                                    Status *
                                                </label>
                                                <select
                                                    name="status_id"
                                                    className="form-select"
                                                    value={formData.status_id}
                                                    onChange={handleChange}
                                                    required
                                                >
                                                    <option value="1">Planning</option>
                                                    <option value="2">Doing</option>
                                                    <option value="3">Done</option>
                                                </select>
                                            </div>

                                            {/* Priority */}
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label">
                                                    Priority *
                                                </label>
                                                <select
                                                    name="priority_id"
                                                    className="form-select"
                                                    value={formData.priority_id}
                                                    onChange={handleChange}
                                                    required
                                                >
                                                    <option value="1">Low</option>
                                                    <option value="2">Medium</option>
                                                    <option value="3">High</option>
                                                </select>
                                            </div>

                                        </div>

                                        {/* Due Date */}
                                        <div className="mb-3">
                                            <label className="form-label">
                                                Due Date
                                            </label>
                                            <input
                                                type="date"
                                                name="due_date"
                                                className="form-control"
                                                value={formData.due_date}
                                                onChange={handleChange}
                                            />
                                        </div>

                                    </div>

                                    <div className="modal-footer">
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={handleCloseModal}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={saving}
                                        >
                                            {saving ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    {editingId ? 'Updating...' : 'Creating...'}
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-check-lg me-2"></i>
                                                    {editingId ? 'Update Task' : 'Create Task'}
                                                </>
                                            )}
                                        </button>
                                    </div>

                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}

        </div>
    );
}

export default Tasks;
