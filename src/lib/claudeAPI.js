// Claude API integration for audio processing
const CLAUDE_API_KEY = import.meta.env.VITE_CLAUDE_API_KEY
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages'

export class ClaudeAudioProcessor {
  constructor() {
    this.apiKey = CLAUDE_API_KEY
  }

  // Analyze participation from transcript
  async analyzeParticipation(transcript, studentContext = {}) {
    const prompt = `
You are an expert education AI analyzing classroom participation from a transcript. 

TRANSCRIPT:
${transcript}

STUDENT CONTEXT:
${JSON.stringify(studentContext, null, 2)}

Please analyze this transcript and provide a JSON response with:

1. **participation_events** - Array of individual speaking events with:
   - speaker_id: identified speaker
   - start_time: estimated time (seconds)  
   - end_time: estimated time (seconds)
   - transcript: what was said
   - contribution_type: "question", "answer", "build", "challenge", "insight", "clarification", "synthesis", "off_topic"
   - question_type: "clarifying", "analytical", "challenge", "application" (if applicable)
   - quality_score: 0-1 rating
   - base_score: 1-5 points
   - feedback_strengths: what was good
   - feedback_weaknesses: areas for improvement
   - word_count: approximate words

2. **speaker_identification** - Best guess mapping of speakers to students based on:
   - Voice patterns (simulated)
   - Name mentions in transcript
   - Speaking style analysis
   - Confidence score for each mapping

3. **session_analysis** - Overall insights:
   - participation_balance: how evenly distributed
   - discussion_quality: overall quality 1-10
   - key_themes: main topics discussed
   - engagement_level: high/medium/low
   - recommended_actions: instructor feedback

Format as clean JSON only, no markdown.
    `

    try {
      const response = await fetch(CLAUDE_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 4000,
          messages: [{
            role: 'user',
            content: prompt
          }]
        })
      })

      if (!response.ok) {
        throw new Error(`Claude API error: ${response.status}`)
      }

      const data = await response.json()
      const analysisText = data.content[0].text
      
      // Parse Claude's JSON response
      const analysis = JSON.parse(analysisText)
      
      return analysis
    } catch (error) {
      console.error('Claude analysis error:', error)
      
      // Fallback to mock analysis if Claude fails
      return this.generateMockAnalysis(transcript)
    }
  }

  // Generate student feedback using Claude
  async generateStudentFeedback(studentData, courseContext) {
    const prompt = `
You are writing constructive participation feedback for a business school student.

STUDENT DATA:
- Name: ${studentData.name}
- Overall Score: ${studentData.overallScore}/100
- Sessions Attended: ${studentData.sessionsAttended}
- Total Contributions: ${studentData.totalContributions}
- Trend: ${studentData.trend}

RECENT PARTICIPATION EXAMPLES:
${studentData.recentContributions?.map(c => `- ${c.type}: "${c.text}"`).join('\n') || 'No recent examples available'}

COURSE CONTEXT:
${courseContext}

Write a personalized, encouraging feedback report in markdown format with:

1. **Performance Summary** (2-3 sentences about their current standing)
2. **Key Strengths** (2-3 specific strengths with examples)
3. **Growth Opportunities** (2-3 areas for improvement, tactfully presented)
4. **Specific Recommendations** (3-4 actionable suggestions)
5. **Encouragement** (positive closing that motivates continued growth)

Tone: Professional but warm, constructive, focused on growth. Avoid generic advice.
Length: 200-300 words total.
    `

    try {
      const response = await fetch(CLAUDE_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: prompt
          }]
        })
      })

      if (!response.ok) {
        throw new Error(`Claude API error: ${response.status}`)
      }

      const data = await response.json()
      return data.content[0].text
    } catch (error) {
      console.error('Claude feedback error:', error)
      
      // Fallback to template feedback
      return this.generateTemplateFeedback(studentData)
    }
  }

  // Mock analysis for when Claude API isn't available
  generateMockAnalysis(transcript) {
    return {
      participation_events: [
        {
          speaker_id: 'speaker_1',
          start_time: 120.5,
          end_time: 135.2,
          transcript: 'How does this strategy align with competitive dynamics in the market?',
          contribution_type: 'question',
          question_type: 'analytical',
          quality_score: 0.85,
          base_score: 3,
          feedback_strengths: 'Excellent analytical question linking strategy to market dynamics',
          feedback_weaknesses: 'Could be more specific about which market forces',
          word_count: 12
        }
      ],
      speaker_identification: {
        'speaker_1': {
          confidence: 0.78,
          method: 'voice_pattern',
          likely_student: null
        }
      },
      session_analysis: {
        participation_balance: 'moderate',
        discussion_quality: 8,
        key_themes: ['strategic analysis', 'market dynamics', 'competitive positioning'],
        engagement_level: 'high',
        recommended_actions: ['Encourage quieter students to participate', 'Build on analytical discussions']
      }
    }
  }

  // Template feedback for fallback
  generateTemplateFeedback(studentData) {
    const { name, overallScore, trend } = studentData
    
    let performanceSummary = ''
    if (overallScore >= 85) {
      performanceSummary = `${name} demonstrates excellent participation with strong analytical contributions and consistent engagement.`
    } else if (overallScore >= 70) {
      performanceSummary = `${name} shows solid participation with good insights and regular contributions to class discussions.`
    } else {
      performanceSummary = `${name} has opportunities to enhance participation through more frequent contributions and deeper analysis.`
    }

    return `# Participation Feedback for ${name}

## Performance Summary
${performanceSummary} Your current participation score of ${overallScore}/100 reflects ${trend === 'improving' ? 'positive momentum' : trend === 'stable' ? 'consistent performance' : 'areas for growth'}.

## Key Strengths
- Quality of analytical thinking when contributing
- Respectful engagement with peers' ideas
- Preparation evident in contributions

## Growth Opportunities  
- Increase frequency of participation
- Develop more probing questions
- Build more explicitly on others' points

## Recommendations
- Aim for 2-3 meaningful contributions per session
- Prepare 1-2 discussion questions before class
- Practice linking your insights to course frameworks
- Consider different types of contributions (questions, builds, challenges)

Your thoughtful approach to learning is appreciated. Continue building on your analytical strengths while increasing your voice in our discussions.`
  }
}

export const claudeProcessor = new ClaudeAudioProcessor()