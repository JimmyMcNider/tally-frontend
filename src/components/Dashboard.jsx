import { useState, useEffect } from 'react'
import { Upload, Users, FileAudio, BarChart3, LogOut, Plus } from 'lucide-react'
import CourseManagement from './CourseManagement'
import RosterUpload from './RosterUpload'
import AudioUpload from './AudioUpload'
import SessionReview from './SessionReview'
import StudentReports from './StudentReports'
import { useToast } from './Toast'
import { supabase } from '../lib/supabase'

export default function Dashboard({ user, onSignOut }) {
  const [activeTab, setActiveTab] = useState('courses')
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [courses, setCourses] = useState([])
  const toast = useToast()

  useEffect(() => {
    // Mock courses for demo
    setCourses([
      { 
        id: 1, 
        name: 'Strategic Management MBA', 
        term: 'Fall 2024',
        students: 45,
        sessions: 12,
        lastSession: '2024-11-14'
      },
      { 
        id: 2, 
        name: 'Business Ethics', 
        term: 'Fall 2024',
        students: 32,
        sessions: 8,
        lastSession: '2024-11-13'
      }
    ])
  }, [])

  const tabs = [
    { id: 'courses', label: 'Courses', icon: Users },
    { id: 'roster', label: 'Upload Roster', icon: Upload },
    { id: 'audio', label: 'Upload Audio', icon: FileAudio },
    { id: 'review', label: 'Review Sessions', icon: BarChart3 },
    { id: 'reports', label: 'Student Reports', icon: FileAudio }
  ]

  return (
    <div className="min-h-screen">
      {/* Modern Header */}
      <div className="bg-uva-gradient shadow-strong">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-8">
            <div className="flex items-center space-x-4">
              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-2xl">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Tally</h1>
                <p className="text-blue-100">Voice-Aware Participation Grading</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="hidden sm:flex items-center space-x-2 text-blue-100">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-sm">Welcome, {user.email}</span>
              </div>
              <button
                onClick={onSignOut}
                className="btn-secondary text-primary-600 bg-white/20 border-white/30 hover:bg-white/30"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Modern Sidebar */}
          <div className="lg:w-1/4">
            <div className="card-elevated sticky top-8">
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Dashboard</h2>
                <nav className="space-y-3">
                  {tabs.map((tab) => {
                    const Icon = tab.icon
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full nav-item ${activeTab === tab.id ? 'active' : ''}`}
                      >
                        <Icon className="h-5 w-5 mr-3" />
                        {tab.label}
                      </button>
                    )
                  })}
                </nav>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4">
            <div className="card-elevated animate-fade-in">
              {activeTab === 'courses' && (
                <CourseManagement 
                  courses={courses} 
                  setCourses={setCourses}
                  onSelectCourse={setSelectedCourse}
                />
              )}
              {activeTab === 'roster' && (
                <RosterUpload courses={courses} selectedCourse={selectedCourse} />
              )}
              {activeTab === 'audio' && (
                <AudioUpload courses={courses} selectedCourse={selectedCourse} />
              )}
              {activeTab === 'review' && (
                <SessionReview courses={courses} selectedCourse={selectedCourse} />
              )}
              {activeTab === 'reports' && (
                <StudentReports courses={courses} selectedCourse={selectedCourse} />
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Toast Container */}
      <toast.ToastContainer />
    </div>
  )
}