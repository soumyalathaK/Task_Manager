import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import TaskFilters from './TaskFilters';
import taskService from '../../services/taskService';
import LoadingSpinner from '../Common/LoadingSpinner';
import EmptyState from '../Common/EmptyState';
import toast from 'react-hot-toast';

const TaskBoard = ({ projectId }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: '',
  });

  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-gray-100' },
    { id: 'in-progress', title: 'In Progress', color: 'bg-blue-100' },
    { id: 'review', title: 'Review', color: 'bg-yellow-100' },
    { id: 'done', title: 'Done', color: 'bg-green-100' },
  ];

  useEffect(() => {
    fetchTasks();
  }, [projectId, filters]);

  const fetchTasks = async () => {
    try {
      const query = { ...filters };
      if (projectId) query.project = projectId;
      const response = await taskService.getAllTasks(query);
      setTasks(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskUpdate = async (updatedTask) => {
    try {
      await taskService.updateTask(updatedTask._id, updatedTask);
      await fetchTasks();
      toast.success('Task updated successfully');
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleTaskDelete = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(taskId);
        await fetchTasks();
        toast.success('Task deleted successfully');
      } catch (error) {
        toast.error('Failed to delete task');
      }
    }
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <TaskFilters filters={filters} setFilters={setFilters} />
        <button
          onClick={() => {
            setSelectedTask(null);
            setShowModal(true);
          }}
          className="bg-primary-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Task</span>
        </button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon="✅"
          title="No tasks yet"
          description="Get started by creating your first task"
          action={
            <button
              onClick={() => {
                setSelectedTask(null);
                setShowModal(true);
              }}
              className="btn-primary"
            >
              Create Task
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map(column => (
            <div key={column.id} className="space-y-3">
              <div className={`${column.color} rounded-lg p-3`}>
                <h3 className="font-semibold text-gray-900">{column.title}</h3>
                <p className="text-xs text-gray-600 mt-1">
                  {getTasksByStatus(column.id).length} tasks
                </p>
              </div>
              <div className="space-y-3">
                {getTasksByStatus(column.id).map(task => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={() => {
                      setSelectedTask(task);
                      setShowModal(true);
                    }}
                    onDelete={() => handleTaskDelete(task._id)}
                    onStatusChange={(newStatus) => {
                      handleTaskUpdate({ ...task, status: newStatus });
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <TaskModal
          projectId={projectId}
          task={selectedTask}
          onClose={() => {
            setShowModal(false);
            setSelectedTask(null);
          }}
          onTaskSaved={fetchTasks}
        />
      )}
    </div>
  );
};

export default TaskBoard;