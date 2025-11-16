import { useState, useEffect } from 'react'
import { Plus, Calendar, Users, BookOpen } from 'lucide-react'
import { courseAPI, handleAPIError } from '../lib/api'

export default function CourseManagement({ courses, setCourses, onSelectCourse }) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [newCourse, setNewCourse] = useState({
    name: '',
    term: '',
    section: '',
    meeting_times: ''
  })

  // Load courses on component mount
  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      setLoading(true)
      const data = await courseAPI.getCourses()
      setCourses(data)
    } catch (err) {
      setError(handleAPIError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError(null)
      
      const courseData = await courseAPI.createCourse(newCourse)
      const newCourseWithCounts = {
        ...courseData,
        students: 0,
        sessions: 0,
        lastSession: null
      }
      
      setCourses([newCourseWithCounts, ...courses])
      setNewCourse({ name: '', term: '', section: '', meeting_times: '' })
      setShowCreateForm(false)
    } catch (err) {
      setError(handleAPIError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Course Management</h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn-accent"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Course
        </button>
      </div>

      {showCreateForm && (
        <div className="mb-8 card animate-scale-in">
          <div className="p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Create New Course</h3>
            <form onSubmit={handleCreateCourse} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Name
                </label>
                <input
                  type="text"
                  required
                  value={newCourse.name}
                  onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                  className="input-modern"
                  placeholder="e.g., Strategic Management MBA"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Term
                </label>
                <input
                  type="text"
                  required
                  value={newCourse.term}
                  onChange={(e) => setNewCourse({ ...newCourse, term: e.target.value })}
                  className="input-modern"
                  placeholder="e.g., Fall 2024"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Section
                </label>
                <input
                  type="text"
                  value={newCourse.section}
                  onChange={(e) => setNewCourse({ ...newCourse, section: e.target.value })}
                  className="input-modern"
                  placeholder="e.g., Section A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meeting Times
                </label>
                <input
                  type="text"
                  value={newCourse.meeting_times}
                  onChange={(e) => setNewCourse({ ...newCourse, meeting_times: e.target.value })}
                  className="input-modern"
                  placeholder="e.g., MWF 10:00-11:00 AM"
                />
              </div>
            </div>
              <div className="flex space-x-4 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Create Course'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {loading && courses.length === 0 ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
          <p className="text-gray-600 mb-6">Create your first course to get started with participation tracking.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="card cursor-pointer animate-fade-in group"
              onClick={() => onSelectCourse(course)}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-accent-gradient rounded-xl flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-white" />
                  </div>
                  <span className="status-success">Active</span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                  {course.name}
                </h3>
                <p className="text-gray-600 mb-4">{course.term}</p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-600">
                      <Users className="h-4 w-4 mr-2 text-primary-600" />
                      <span className="text-sm">{course.students} students</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Calendar className="h-4 w-4 mr-2 text-primary-600" />
                      <span className="text-sm">{course.sessions} sessions</span>
                    </div>
                  </div>
                  
                  {course.lastSession && (
                    <div className="text-xs text-gray-500">
                      Last session: {course.lastSession}
                    </div>
                  )}
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-primary-600 font-medium group-hover:text-primary-700">
                      Manage Course
                    </span>
                    <span className="text-gray-400 group-hover:text-primary-600 transition-colors">→</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}