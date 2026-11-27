
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

function TaskDetails() {
    const { id } = useParams();

    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updating, setUpdating] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const fetchTask = async () => {
        try {
            const response = await api.get(`/tasks/${id}`);

            setTask(response.data.task || response.data);
            setError('');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load task details.'
            );
        }
    };

    useEffect(() => {
        let ignore = false;

        const loadTask = async () => {
            try {
                const response = await api.get(`/tasks/${id}`);

                if (!ignore) {
                    setTask(response.data.task || response.data);
                    setError('');
                }
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load task details.'
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        loadTask();

        return () => {
            ignore = true;
        };
    }, [id]);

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

    const handleStatusChange = async (e) => {
        const newStatusId = Number(e.target.value);

        try {
            setUpdating(true);
            setSuccessMessage('');
            setError('');

            await api.put(`/tasks/${id}`, {
                status_id: newStatusId,
            });

            await fetchTask();

            setSuccessMessage('Task status updated successfully!');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to update task status.'
            );
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary"></div>
                <p className="text-muted mt-2">Loading task details...</p>
            </div>
        );
    }

    if (error || !task) {
        return (
            <div className="container py-4">
                <div className="alert alert-danger">
                    {error || 'Task not found.'}
                </div>

                <Link to="/tasks" className="btn btn-outline-primary">
                    Back to Tasks
                </Link>
            </div>
        );
    }

    return (
        <div className="container py-4">

            {/* Success Message */}
            {successMessage && (
                <div className="alert alert-success alert-dismissible fade show">
                    <i className="bi bi-check-circle-fill me-2"></i>
                    {successMessage}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setSuccessMessage('')}
                    ></button>
                </div>
            )}

            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2 className="fw-bold mb-1">Task Details</h2>
                    <p className="text-muted mb-0">
                        View complete task information.
                    </p>
                </div>

                <Link to="/tasks" className="btn btn-outline-primary">
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Tasks
                </Link>
            </div>

            {/* Task Information */}
            <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                        <div>
                            <small className="text-muted">
                                Task #{task.id}
                            </small>

                            <h3 className="fw-bold mt-1">
                                {task.title}
                            </h3>
                        </div>

                        <div className="d-flex gap-2">
                            <span className={`badge bg-${getStatusColor(task.status?.name)} fs-6`}>
                                {task.status?.name || 'Unknown'}
                            </span>

                            <span className={`badge bg-${getPriorityColor(task.priority?.name)} fs-6`}>
                                {task.priority?.name || 'Unknown'}
                            </span>
                        </div>
                    </div>

                    <hr />

                    {/* Description */}
                    <div className="mb-4">
                        <h5 className="fw-bold">Description</h5>

                        <p className="text-muted mb-0">
                            {task.description || 'No description provided.'}
                        </p>
                    </div>

                    <hr />

                    {/* Other Information */}
                    <div className="row g-4">

                        <div className="col-md-6">
                            <small className="text-muted">Created By</small>
                            <p className="fw-semibold mb-0">
                                {task.creator?.name || '-'}
                            </p>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Assigned To</small>
                            <p className="fw-semibold mb-0">
                                {task.assignee?.name || 'Unassigned'}
                            </p>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Status</small>

                            <p className="fw-semibold mb-2">
                                {task.status?.name || '-'}
                            </p>

                            <label className="form-label fw-semibold">
                                Update Task Status
                            </label>

                            <select
                                className="form-select"
                                value={task.status_id}
                                onChange={handleStatusChange}
                                disabled={updating}
                            >
                                <option value={1}>Planning</option>
                                <option value={2}>Doing</option>
                                <option value={3}>Done</option>
                            </select>

                            {updating && (
                                <small className="text-muted">
                                    Updating status...
                                </small>
                            )}
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Priority</small>
                            <p className="fw-semibold mb-0">
                                {task.priority?.name || '-'}
                            </p>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Due Date</small>
                            <p className="fw-semibold mb-0">
                                {task.due_date
                                    ? new Date(task.due_date).toLocaleDateString()
                                    : 'No due date'}
                            </p>
                        </div>

                        <div className="col-md-6">
                            <small className="text-muted">Created At</small>
                            <p className="fw-semibold mb-0">
                                {task.created_at
                                    ? new Date(task.created_at).toLocaleDateString()
                                    : '-'}
                            </p>
                        </div>

                    </div>
                </div>
            </div>

            <hr className="my-4" />

            {/* Activity History */}
            <div className="mt-4">
                <h5 className="fw-bold mb-4">
                    <i className="bi bi-clock-history me-2"></i>
                    Activity History
                </h5>

                {task.activities && task.activities.length > 0 ? (
                    <div className="list-group list-group-flush">

                        {task.activities.map((activity) => (
                            <div
                                key={activity.id}
                                className="list-group-item px-0 py-3"
                            >
                                <div className="d-flex gap-3">

                                    <div>
                                        <span className="badge bg-primary rounded-circle p-2">
                                            <i className="bi bi-activity"></i>
                                        </span>
                                    </div>

                                    <div className="flex-grow-1">
                                        <div className="d-flex justify-content-between flex-wrap gap-2">

                                            <strong>
                                                {activity.action}
                                            </strong>

                                            <small className="text-muted">
                                                {new Date(
                                                    activity.created_at
                                                ).toLocaleString()}
                                            </small>

                                        </div>

                                        <p className="text-muted mb-1">
                                            {activity.description}
                                        </p>

                                        <small className="text-secondary">
                                            <i className="bi bi-person me-1"></i>
                                            {activity.user?.name || 'Unknown User'}
                                        </small>
                                    </div>

                                </div>
                            </div>
                        ))}

                    </div>
                ) : (
                    <div className="text-center text-muted py-4">
                        <i className="bi bi-clock-history fs-2"></i>
                        <p className="mt-2 mb-0">
                            No activity history available.
                        </p>
                    </div>
                )}
            </div>

        </div>
    );
}

export default TaskDetails;
