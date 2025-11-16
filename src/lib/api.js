import { supabase } from './supabase'

// Course API
export const courseAPI = {
  // Get all courses for the current user
  async getCourses() {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        id,
        name,
        term,
        section,
        meeting_times,
        description,
        created_at,
        enrollments(count),
        sessions(count)
      `)
      .order('created_at', { ascending: false })

    if (error) throw error
    
    return data.map(course => ({
      ...course,
      students: course.enrollments?.[0]?.count || 0,
      sessions: course.sessions?.[0]?.count || 0,
      lastSession: null // TODO: Get from sessions
    }))
  },

  // Create a new course
  async createCourse(courseData) {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('courses')
      .insert({
        instructor_id: user.id,
        tenant_id: '11111111-1111-1111-1111-111111111111', // Default tenant
        ...courseData
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Get course details
  async getCourse(courseId) {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single()

    if (error) throw error
    return data
  }
}

// Enrollment API
export const enrollmentAPI = {
  // Get students for a course
  async getStudents(courseId) {
    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .eq('course_id', courseId)
      .order('student_name')

    if (error) throw error
    return data
  },

  // Bulk upload students from CSV
  async uploadRoster(courseId, students) {
    const enrollments = students.map(student => ({
      course_id: courseId,
      student_id: null, // Will be linked when student signs up
      student_name: student.name,
      student_email: student.email,
      external_student_id: student.studentId
    }))

    const { data, error } = await supabase
      .from('enrollments')
      .insert(enrollments)
      .select()

    if (error) throw error
    return data
  },

  // Delete student from course
  async removeStudent(enrollmentId) {
    const { error } = await supabase
      .from('enrollments')
      .delete()
      .eq('id', enrollmentId)

    if (error) throw error
  }
}

// Session API
export const sessionAPI = {
  // Get sessions for a course
  async getSessions(courseId) {
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('course_id', courseId)
      .order('session_date', { ascending: false })

    if (error) throw error
    return data
  },

  // Create a new session
  async createSession(sessionData) {
    const { data, error } = await supabase
      .from('sessions')
      .insert({
        status: 'pending',
        ...sessionData
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Update session
  async updateSession(sessionId, updates) {
    const { data, error } = await supabase
      .from('sessions')
      .update(updates)
      .eq('id', sessionId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Upload audio file for session
  async uploadAudio(sessionId, file) {
    const fileName = `${sessionId}/${Date.now()}-${file.name}`
    
    // Upload to Supabase storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('session-audio')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('session-audio')
      .getPublicUrl(fileName)

    // Save file record
    const { data, error } = await supabase
      .from('session_audio_files')
      .insert({
        session_id: sessionId,
        file_name: file.name,
        file_size: file.size,
        file_url: publicUrl,
        mime_type: file.type,
        duration_seconds: null // Will be set during processing
      })
      .select()
      .single()

    if (error) throw error
    return data
  }
}

// Session Scores API
export const sessionScoreAPI = {
  // Get scores for a session
  async getSessionScores(sessionId) {
    const { data, error } = await supabase
      .from('session_scores')
      .select(`
        *,
        enrollments!inner(student_name, student_email)
      `)
      .eq('session_id', sessionId)
      .order('session_participation_score', { ascending: false })

    if (error) throw error
    
    return data.map(score => ({
      ...score,
      name: score.enrollments.student_name,
      email: score.enrollments.student_email
    }))
  },

  // Update a session score
  async updateScore(scoreId, updates, userId, reason) {
    // Get current score for audit
    const { data: currentScore } = await supabase
      .from('session_scores')
      .select('session_participation_score')
      .eq('id', scoreId)
      .single()

    // Update the score
    const { data, error } = await supabase
      .from('session_scores')
      .update(updates)
      .eq('id', scoreId)
      .select()
      .single()

    if (error) throw error

    // Log the change
    if (currentScore && updates.session_participation_score) {
      await supabase
        .from('score_overrides')
        .insert({
          session_score_id: scoreId,
          changed_by: userId,
          field_name: 'session_participation_score',
          old_value: currentScore.session_participation_score.toString(),
          new_value: updates.session_participation_score.toString(),
          reason
        })
    }

    return data
  },

  // Approve/flag scores
  async approveScore(scoreId, userId) {
    return this.updateScore(scoreId, { 
      is_approved: true, 
      approved_by: userId, 
      approved_at: new Date().toISOString() 
    }, userId, 'Approved by instructor')
  },

  async flagScore(scoreId, reason, userId) {
    return this.updateScore(scoreId, { 
      is_flagged: true, 
      flag_reason: reason 
    }, userId, `Flagged: ${reason}`)
  }
}

// Participation Events API  
export const participationAPI = {
  // Get participation events for a student in a session
  async getStudentEvents(sessionId, studentId) {
    const { data, error } = await supabase
      .from('participation_events')
      .select('*')
      .eq('session_id', sessionId)
      .eq('student_id', studentId)
      .order('start_time')

    if (error) throw error
    return data
  },

  // Get all events for a session
  async getSessionEvents(sessionId) {
    const { data, error } = await supabase
      .from('participation_events')
      .select(`
        *,
        enrollments!inner(student_name)
      `)
      .eq('session_id', sessionId)
      .order('start_time')

    if (error) throw error
    return data
  }
}

// Course Scores API
export const courseScoreAPI = {
  // Get course scores for all students
  async getCourseScores(courseId) {
    const { data, error } = await supabase
      .from('course_scores')
      .select(`
        *,
        enrollments!inner(student_name, student_email)
      `)
      .eq('course_id', courseId)
      .order('course_participation_score', { ascending: false })

    if (error) throw error
    
    return data.map(score => ({
      ...score,
      name: score.enrollments.student_name,
      email: score.enrollments.student_email
    }))
  }
}

// Feedback Reports API
export const feedbackAPI = {
  // Get feedback reports for a course
  async getFeedbackReports(courseId) {
    const { data, error } = await supabase
      .from('feedback_reports')
      .select(`
        *,
        enrollments!inner(student_name, student_email)
      `)
      .eq('course_id', courseId)
      .order('created_at', { ascending: false })

    if (error) throw error
    
    return data.map(report => ({
      ...report,
      name: report.enrollments.student_name,
      email: report.enrollments.student_email
    }))
  },

  // Generate and save feedback report
  async generateReport(courseId, studentId, reportData) {
    const { data, error } = await supabase
      .from('feedback_reports')
      .insert({
        course_id: courseId,
        student_id: studentId,
        ...reportData
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Send report via email (mark as sent)
  async sendReport(reportId, emailAddress) {
    const { data, error } = await supabase
      .from('feedback_reports')
      .update({
        sent_at: new Date().toISOString(),
        sent_to_email: emailAddress
      })
      .eq('id', reportId)
      .select()
      .single()

    if (error) throw error
    return data
  }
}

// File upload utilities
export const fileAPI = {
  // Upload file to Supabase storage
  async uploadFile(bucket, path, file) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file)

    if (error) throw error
    return data
  },

  // Get public URL for file
  getPublicUrl(bucket, path) {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path)
    
    return data.publicUrl
  },

  // Delete file
  async deleteFile(bucket, path) {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path])

    if (error) throw error
  }
}

// Error handling utility
export const handleAPIError = (error) => {
  console.error('API Error:', error)
  
  if (error.code === 'PGRST116') {
    return 'No data found'
  }
  
  if (error.code === '23505') {
    return 'This record already exists'
  }
  
  if (error.message) {
    return error.message
  }
  
  return 'An unexpected error occurred'
}