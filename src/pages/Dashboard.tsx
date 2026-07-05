import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useClasses } from '../contexts/ClassesContext';
import { useAttendance } from '../contexts/AttendanceContext';
import { Plus, Users, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { classes, createClass } = useClasses();
  const { records } = useAttendance();
  const [isCreating, setIsCreating] = useState(false);
  const [newClassName, setNewClassName] = useState('');

  const myClasses = classes.filter(c => c.teacher_id === user?.id);
  const myClassIds = myClasses.map(c => c.id);
  const myRecentAttendance = records.filter(r => myClassIds.includes(r.class_id));

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (newClassName.trim()) {
      createClass(newClassName.trim());
      toast.success(`Class "${newClassName.trim()}" created successfully!`);
      setNewClassName('');
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white shadow-sm rounded-xl p-8 border border-gray-100 bg-gradient-to-r from-blue-50 to-white">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-lg text-gray-600">
          Welcome back, <span className="font-semibold text-blue-700">{user?.name}</span>!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Total Classes</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">{myClasses.length}</p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Total Scans</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">{myRecentAttendance.length}</p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
            <span className="font-bold text-xl">QR</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Your Classes
          </h2>
          {!isCreating && (
            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm text-sm"
            >
              <Plus className="w-4 h-4" />
              Create Class
            </button>
          )}
        </div>

        {isCreating && (
          <form onSubmit={handleCreateClass} className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 flex gap-4 items-center">
            <input
              type="text"
              autoFocus
              placeholder="e.g., Computer Science 101"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={!newClassName.trim()}
              className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myClasses.length === 0 && !isCreating ? (
            <div className="col-span-full py-12 text-center bg-white rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500">You haven't created any classes yet.</p>
              <button
                onClick={() => setIsCreating(true)}
                className="mt-4 text-blue-600 font-medium hover:underline"
              >
                Create your first class
              </button>
            </div>
          ) : (
            myClasses.map((cls) => {
              const classAttendance = records.filter(r => r.class_id === cls.id).length;
              return (
                <Link
                  key={cls.id}
                  to={`/class/${cls.id}`}
                  className="group bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between h-40"
                >
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {cls.name}
                    </h3>
                    <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                      <Users className="w-4 h-4" /> {classAttendance} Total Records
                    </p>
                  </div>
                  <div className="flex items-center text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    Manage Attendance <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
