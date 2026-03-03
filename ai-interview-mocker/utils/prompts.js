/**
 * Centralized AI prompt definitions for the AI Interview Mocker application.
 *
 * All prompts sent to the AI model are defined here for easy discovery and maintenance.
 */

/**
 * Generates the prompt for creating mock interview questions.
 * Used in: app/dashboard/_components/AddNewInterview.jsx
 *
 * @param {string} jobPosition - The job role/position
 * @param {string} jobDesc - The job description or tech stack
 * @param {string} jobExperience - Years of experience
 * @param {number|string} questionCount - Number of questions to generate
 * @returns {string}
 */
export function getInterviewQuestionsPrompt(jobPosition, jobDesc, jobExperience, questionCount) {
    return `Job position: ${jobPosition}, Job Description: ${jobDesc}, Years of Experience: ${jobExperience}, Based on Job Position, Job Description & Years of Experience generate ${questionCount} interview questions along with Answers in JSON format. Give us question and answer fields in the JSON`;
}

/**
 * Generates the prompt for evaluating a user's interview answer and providing feedback.
 * Used in: app/dashboard/interview/[interviewId]/start/_components/RecordAnswerSection.jsx
 *
 * @param {string} question - The interview question that was asked
 * @param {string} userAnswer - The answer provided by the user
 * @returns {string}
 */
export function getAnswerFeedbackPrompt(question, userAnswer) {
    return (
        "Question:" + question + "\n" +
        ", User Answer:" + userAnswer +
        ", Based on the question and user answer for the given interview question \n" +
        "please give us rating for answer on a scale of 1 to 5 (where 1 is poor and 5 is excellent), and feedback as area of improvement if any" +
        "in just 3 to 5 lines to improve it in JSON format with rating field (number from 1-5) and feedback field"
    );
}

/**
 * Generates the prompt for fetching AI insight on a given interview question.
 * Used in: app/api/questions/ai-insight/route.js
 *
 * @param {string} question - The interview question to analyse
 * @returns {string}
 */
export function getAiInsightPrompt(question) {
    return `
        As an experienced technical interviewer and career coach, analyze this interview question and provide detailed insights:

        Question: "${question}"

        Please provide:
        1. Key points the candidate should cover
        2. Common mistakes to avoid
        3. Follow-up questions the interviewer might ask
        4. Similar companies that ask this type of question
        5. Difficulty assessment and tips

        Format your response as a structured analysis that will help the candidate prepare effectively.
        `;
}

/**
 * Generates the prompt for creating categorized interview questions (HR / technical / company-specific).
 * Used in: app/api/questions/generate/route.js
 *
 * @param {string} category - "hr" | "technical" | "company-specific"
 * @param {string} difficulty - Difficulty level
 * @param {string} jobRole - Target job role
 * @param {string} company - Target company
 * @param {string} technology - Technology focus (for technical category)
 * @param {number} count - Number of questions to generate
 * @returns {string}
 */
export function getGenerateQuestionsPrompt(category, difficulty, jobRole, company, technology, count) {
    if (category === 'hr') {
        return `Generate ${count} HR/Behavioral interview questions for ${jobRole || 'any job role'} position with ${difficulty} difficulty level. 
            Focus on behavioral situations, cultural fit, motivation, and soft skills.
            Each question should be relevant and realistic.
            
            Return ONLY a valid JSON array with objects containing:
            - question: the interview question (string)
            - answer: a detailed answer guide (string) 
            - tags: array of relevant tags (array of strings)
            - estimatedTime: estimated time to answer (string like "3-4 minutes")
            
            Example format:
            [
                {
                    "question": "Tell me about a time when you had to work under pressure.",
                    "answer": "Use the STAR method to describe a specific situation...",
                    "tags": ["pressure", "stress-management", "problem-solving"],
                    "estimatedTime": "4-5 minutes"
                }
            ]`;
    }

    if (category === 'technical') {
        return `Generate ${count} technical interview questions for ${jobRole || 'software developer'} position with ${difficulty} difficulty level.
            ${technology ? `Focus specifically on ${technology} technology.` : 'Cover general software development concepts.'}
            Include coding problems, system design, algorithms, and technical concepts appropriate for the difficulty level.
            
            Return ONLY a valid JSON array with objects containing:
            - question: the interview question (string)
            - answer: a detailed technical answer with explanations (string)
            - tags: array of relevant technical tags (array of strings)
            - estimatedTime: estimated time to answer (string like "5-8 minutes")
            
            Example format:
            [
                {
                    "question": "Explain the difference between let, const, and var in JavaScript.",
                    "answer": "Let and const are block-scoped while var is function-scoped...",
                    "tags": ["javascript", "variables", "scope"],
                    "estimatedTime": "3-4 minutes"
                }
            ]`;
    }

    if (category === 'company-specific') {
        return `Generate ${count} company-specific interview questions commonly asked at ${company || 'top tech companies'} for ${jobRole || 'software developer'} position with ${difficulty} difficulty level.
            Include questions about company culture, values, products, leadership principles, and specific challenges they face.
            Make questions realistic and based on what ${company || 'major companies'} actually ask in interviews.
            
            Return ONLY a valid JSON array with objects containing:
            - question: the company-specific interview question (string)
            - answer: a comprehensive answer guide mentioning company specifics (string)
            - tags: array of relevant tags including company name (array of strings)
            - estimatedTime: estimated time to answer (string like "4-6 minutes")
            
            Example format:
            [
                {
                    "question": "Why do you want to work at ${company || 'this company'} specifically?",
                    "answer": "Research the company's mission, recent achievements, and connect your goals...",
                    "tags": ["${company || 'company'}", "motivation", "culture-fit"],
                    "estimatedTime": "3-4 minutes"
                }
            ]`;
    }

    return "";
}

/**
 * Generates the prompt for creating realistic interview questions based on real interview patterns.
 * Used in: app/api/interviews/generate/route.js
 *
 * @param {string} category - "hr" | "technical" | "company-specific" | "mixed"
 * @param {string} difficulty - Difficulty level
 * @param {string} jobRole - Target job role
 * @param {string} company - Target company
 * @param {string} technology - Technology focus
 * @param {number} count - Number of questions to generate
 * @returns {string}
 */
export function getRealisticQuestionsPrompt(category, difficulty, jobRole, company, technology, count) {
    let prompt = "";

    if (category === 'hr') {
        prompt = `Generate ${count} realistic HR/Behavioral interview questions that are commonly asked at ${company || 'top tech companies'} for ${jobRole || 'software developer'} positions.
        
        Base these questions on ACTUAL interview patterns and questions that companies like ${company || 'Google, Microsoft, Amazon, Meta'} typically ask.
        Difficulty level: ${difficulty}
        
        Focus on:
        - Real behavioral scenarios commonly encountered in interviews
        - Questions that assess cultural fit for ${company || 'tech companies'}
        - Leadership and teamwork situations
        - Problem-solving and conflict resolution
        - Career motivation and growth mindset
        
        Make these questions realistic and specific, not generic. Include questions that would realistically be asked in ${difficulty} difficulty interviews.`;

    } else if (category === 'technical') {
        prompt = `Generate ${count} realistic technical interview questions commonly asked at ${company || 'top tech companies'} for ${jobRole || 'software developer'} positions.
        
        Base these on ACTUAL technical interview patterns from companies like ${company || 'Google, Microsoft, Amazon, Meta, Apple'}.
        Technology focus: ${technology || 'general software development'}
        Difficulty level: ${difficulty}
        
        Include:
        - Coding problems that are actually asked in interviews
        - System design questions appropriate for the role level
        - Technology-specific questions for ${technology || 'common technologies'}
        - Algorithm and data structure problems
        - Real scenarios and constraints that interviewers use
        
        Make these questions challenging and realistic, matching the ${difficulty} difficulty level of actual company interviews.`;

    } else if (category === 'company-specific') {
        prompt = `Generate ${count} company-specific interview questions that ${company || 'top tech companies'} actually ask candidates for ${jobRole || 'software developer'} positions.
        
        Base these on REAL questions that ${company || 'major companies'} are known to ask in interviews.
        Difficulty level: ${difficulty}
        
        Include:
        - Questions about ${company || 'the company'}'s products, services, and mission
        - Cultural fit questions specific to ${company || 'the company'}'s values
        - Role-specific challenges and scenarios
        - Questions about why candidates want to work at ${company || 'the company'}
        - Industry-specific knowledge relevant to ${company || 'the company'}'s domain
        
        Research and base these on documented interview experiences and actual questions reported by candidates.`;

    } else {
        prompt = `Generate ${count} mixed interview questions (combination of behavioral, technical, and company-specific) that are commonly asked at ${company || 'top tech companies'} for ${jobRole || 'software developer'} positions.
        
        Base these on ACTUAL interview patterns and real questions from companies like ${company || 'Google, Microsoft, Amazon, Meta'}.
        Technology focus: ${technology || 'general software development'}
        Difficulty level: ${difficulty}
        
        Include a balanced mix of:
        - Real behavioral questions (40%)
        - Technical questions (40%) 
        - Company/role-specific questions (20%)
        
        Make these realistic and based on documented interview experiences.`;
    }

    prompt += `
    
    IMPORTANT: Base these questions on REAL interview experiences, not generic templates.
    
    Return ONLY a valid JSON array with objects containing:
    - question: the realistic interview question (string)
    - answer: a detailed answer guide with specific examples and strategies (string)
    - isRealQuestion: false
    - questionSource: "AI-Generated (Based on Real Patterns)"
    
    Example format:
    [
        {
            "question": "Tell me about a time when you had to deal with a difficult team member and how you handled it.",
            "answer": "Use the STAR method. Look for specific examples showing conflict resolution, empathy, and professional communication. Good answers demonstrate the ability to find common ground, escalate appropriately when needed, and maintain team productivity. Example: 'In my previous role, I had a team member who consistently missed deadlines...'",
            "isRealQuestion": false,
            "questionSource": "AI-Generated (Based on Real Patterns)"
        }
    ]`;

    return prompt;
}

/**
 * Generates the prompt for creating company-specific questions sourced from real interview experiences online.
 * Used in: app/api/questions/generate-from-web/route.js
 *
 * @param {string} company - Target company
 * @param {string} jobRole - Target job role
 * @param {string} difficulty - Difficulty level
 * @param {number} count - Number of questions to generate
 * @returns {string}
 */
export function getGenerateFromWebPrompt(company, jobRole, difficulty, count) {
    return `You are an expert interviewer with access to real interview experiences shared online by engineers. 

        Generate ${count} realistic interview questions that are commonly asked at ${company} for ${jobRole || 'Software Engineer'} positions with ${difficulty} difficulty level.

        Base these questions on REAL interview experiences that people have shared on platforms like:
        - Glassdoor interview experiences
        - LeetCode discussions  
        - Blind app posts
        - Reddit interview experiences
        - Company-specific interview prep forums
        - Engineering blog posts about interviews

        For ${company}, focus on their known interview style and frequently asked question patterns. Include:

        1. **Technical Questions** (60%):
           - Actual coding problems reported by candidates
           - System design questions specific to ${company}'s products/services
           - Technology-specific questions relevant to ${company}'s stack
           - Problem-solving scenarios they actually use

        2. **Behavioral Questions** (25%):
           - Leadership principles questions (if applicable to ${company})
           - Cultural fit questions specific to ${company}
           - Scenario-based questions about teamwork, conflict resolution
           - Questions about handling pressure and deadlines

        3. **Company-Specific Questions** (15%):
           - Questions about ${company}'s products, mission, and values
           - Industry knowledge relevant to ${company}
           - "Why ${company}?" variations
           - Questions about recent ${company} news or developments

        Make sure questions are:
        - Actually asked in real interviews (not generic templates)
        - Appropriate for ${difficulty} difficulty level
        - Relevant to ${jobRole || 'Software Engineer'} role
        - Specific to ${company}'s interview culture and style

        Return ONLY a valid JSON array with objects containing:
        - question: the realistic interview question (string)
        - answer: detailed answer guide with specific strategies (string)
        - category: "technical", "hr", or "company-specific" (string)
        - difficulty: "${difficulty}" (string)
        - jobRole: "${jobRole || 'Software Engineer'}" (string)
        - company: "${company}" (string)
        - tags: array of relevant tags (array of strings)
        - estimatedTime: estimated time to answer (string)
        - isRealQuestion: false (boolean)
        - questionSource: "AI-Generated from Real Interview Data" (string)
        - interviewRound: likely interview round where this would be asked (string)

        Example format:
        [
            {
                "question": "Design a system to handle ${company}'s scale of user requests (real system design question)",
                "answer": "Detailed technical approach with specific technologies and trade-offs...",
                "category": "technical",
                "difficulty": "${difficulty}",
                "jobRole": "${jobRole || 'Software Engineer'}",
                "company": "${company}",
                "tags": ["system-design", "scalability", "${company.toLowerCase()}"],
                "estimatedTime": "45 minutes",
                "isRealQuestion": false,
                "questionSource": "AI-Generated from Real Interview Data",
                "interviewRound": "Technical Round 2"
            }
        ]`;
}
