
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../context/useAuth';
import api from '../services/api';

function Dashboard() {
    const { user } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch tasks from Laravel API
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/tasks');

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
                const response = await api.get('/tasks');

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

    // Calculate task statistics
    const totalTasks = tasks.length;

    const planningTasks = tasks.filter(
        (task) => task.status?.name === 'Planning'
    ).length;

    const doingTasks = tasks.filter(
        (task) => task.status?.name === 'Doing'
    ).length;

    const doneTasks = tasks.filter(
        (task) => task.status?.name === 'Done'
    ).length;

    // Calculate completion percentage
    const completionPercentage = totalTasks > 0
        ? Math.round((doneTasks / totalTasks) * 100)
        : 0;

    const summaryCards = [
        {
            title: 'Total Tasks',
            count: totalTasks,
            icon: 'bi-list-task',
            color: 'primary',
        },
        {
            title: 'Planning',
            count: planningTasks,
            icon: 'bi-clock',
            color: 'warning',
        },
        {
            title: 'Doing',
            count: doingTasks,
            icon: 'bi-arrow-repeat',
            color: 'info',
        },
        {
            title: 'Done',
            count: doneTasks,
            icon: 'bi-check-circle',
            color: 'success',
        },
    ];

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

    // Show newest tasks first
    const recentTasks = [...tasks]
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);

    return (
        <div className="container py-4">

            {/* Welcome Section */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                <div>
                    <h2 className="fw-bold">
                        Welcome, {user?.name || 'User'}!
                    </h2>

                    <p className="text-muted mb-0">
                        Here's your task management overview.
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2">
                    <span className="badge bg-primary fs-6">
                        {user?.role?.name || 'Member'}
                    </span>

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

            {/* Loading */}
            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>

                    <p className="mt-2 text-muted">
                        Loading dashboard...
                    </p>
                </div>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="row g-3 mb-4">
                        {summaryCards.map((card) => (
                            <div
                                className="col-12 col-sm-6 col-lg-3"
                                key={card.title}
                            >
                                <div className="card border-0 shadow-sm h-100">
                                    <div className="card-body d-flex justify-content-between align-items-center">
                                        <div>
                                            <p className="text-muted mb-2">
                                                {card.title}
                                            </p>

                                            <h3 className="fw-bold mb-0">
                                                {card.count}
                                            </h3>
                                        </div>

                                        <div className={`bg-${card.color}-subtle text-${card.color} rounded-3 p-3`}>
                                            <i className={`bi ${card.icon} fs-3`}></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Completion Progress */}
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <h5 className="fw-bold mb-0">
                                    Task Completion
                                </h5>

                                <span className="fw-bold text-success">
                                    {completionPercentage}%
                                </span>
                            </div>

                            <div
                                className="progress"
                                style={{ height: '12px' }}
                            >
                                <div
                                    className="progress-bar bg-success"
                                    role="progressbar"
                                    style={{
                                        width: `${completionPercentage}%`
                                    }}
                                    aria-valuenow={completionPercentage}
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                ></div>
                            </div>

                            <small className="text-muted mt-2 d-block">
                                {doneTasks} of {totalTasks} tasks completed.
                            </small>
                        </div>
                    </div>

                    {/* Recent Tasks */}
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                            <h5 className="fw-bold mb-0">
                                Recent Tasks
                            </h5>

                            <Link
                                to="/tasks"
                                className="btn btn-sm btn-outline-primary"
                            >
                                View All
                            </Link>
                        </div>

                        <div className="card-body p-0">
                            {recentTasks.length === 0 ? (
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
                                                <th>Task</th>
                                                <th>Assignee</th>
                                                <th>Priority</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {recentTasks.map((task) => (
                                                <tr key={task.id}>
                                                    <td>
                                                        <div className="fw-semibold">
                                                            {task.title}
                                                        </div>

                                                        <small className="text-muted">
                                                            Task #{task.id}
                                                        </small>
                                                    </td>

                                                    <td>
                                                        {task.assignee?.name || 'Unassigned'}
                                                    </td>

                                                    <td>
                                                        {task.priority?.name || '-'}
                                                    </td>

                                                    <td>
                                                        <span className={`badge bg-${getStatusColor(task.status?.name)}`}>
                                                            {task.status?.name || '-'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}

        </div>
    );
}

export default Dashboard;
