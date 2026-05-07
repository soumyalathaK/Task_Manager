import React, { useState, useEffect } from 'react';
import { 
  FolderKanban, 
  CheckSquare, 
  Users, 
  TrendingUp,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import StatsCard from './StatsCard';
import RecentActivity from './RecentActivity';
import projectService from '../../services/projectService';
import taskService from '../../services/taskService';
import LoadingSpinner from '../Common/LoadingSpinner';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    teamMembers: 12,
  });
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [projectsRes, tasksRes] = await Promise.all([
        projectService.getAllProjects(),
        taskService.getAllTasks(),
      ]);

      const tasks = tasksRes.data || [];
      const completedTasks = tasks.filter(t => t.status === 'done').length;

      setStats({
        totalProjects: projectsRes.data?.length || 0,
        totalTasks: tasks.length,
        completedTasks: completedTasks,
        teamMembers: 12,
      });

      // Mock recent activities (in production, you'd have an activity endpoint)
      setRecentActivities([
        { id: 1, type: 'task', action: 'created', title: 'Design System', user: 'John Doe', time: '2 hours ago' },
        { id: 2, type: 'project', action: 'completed', title: 'Mobile App', user: 'Jane Smith', time: '5 hours ago' },
        { id: 3, type: 'task', action: 'updated', title: 'API Integration', user: 'Mike Johnson', time: '1 day ago' },
      ]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const statsData = [
    {
      title: 'Total Projects',
      value: stats.totalProjects,
      icon: FolderKanban,
      color: 'bg-blue-500',
      trend: { value: 12, isUp: true },
    },
    {
      title: 'Total Tasks',
      value: stats.totalTasks,
      icon: CheckSquare,
      color: 'bg-purple-500',
      trend: { value: 8, isUp: true },
    },
    {
      title: 'Completed Tasks',
      value: stats.completedTasks,
      icon: TrendingUp,
      color: 'bg-green-500',
      trend: { value: 5, isUp: true },
    },
    {
      title: 'Team Members',
      value: stats.teamMembers,
      icon: Users,
      color: 'bg-orange-500',
      trend: { value: 2, isUp: true },
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <StatsCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Progress</h3>
            <div className="space-y-4">
              {/* Progress bars will go here - you can map through projects */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Overall Completion</span>
                  <span className="font-medium">{Math.round((stats.completedTasks / stats.totalTasks) * 100) || 0}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(stats.completedTasks / stats.totalTasks) * 100 || 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors">
              Create New Project
            </button>
            <button className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
              Add New Task
            </button>
            <button className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
              Invite Team Member
            </button>
          </div>
        </div>
      </div>

      <RecentActivity activities={recentActivities} />
    </div>
  );
};

export default Dashboard;