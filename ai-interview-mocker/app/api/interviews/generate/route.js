import { db } from "@/utils/db";
import { MockInterview, QuestionBank } from "@/utils/schema";
import { NextResponse } from "next/server";
import { chatSession } from "@/utils/OpenRouterAI";
import { getRealisticQuestionsPrompt } from "@/utils/prompts";
import { v4 as uuidv4 } from 'uuid';
import { eq, and, desc } from "drizzle-orm";

export async function POST(request) {
    try {
        const { category, difficulty, jobRole, company, technology, userId, userEmail } = await request.json();

        // Validate required fields
        if (!userId || !userEmail) {
            return NextResponse.json(
                { error: 'User ID and email are required' },
                { status: 400 }
            );
        }

        const questionCount = process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT || 5;
        let questionsArray = [];

        // First, try to get real questions from the database
        const realQuestions = await fetchRealQuestions(category, difficulty, jobRole, company, technology, questionCount);
        
        if (realQuestions.length > 0) {
            questionsArray = realQuestions.map(q => ({
                question: q.question,
                answer: q.answer,
                isRealQuestion: true,
                questionSource: q.questionSource,
                company: q.company,
                interviewYear: q.interviewYear,
                interviewRound: q.interviewRound
            }));
        }

        // If we need more questions, generate AI questions based on real interview patterns
        const remainingCount = questionCount - questionsArray.length;
        if (remainingCount > 0) {
            const aiQuestions = await generateRealisticQuestions(
                category, difficulty, jobRole, company, technology, remainingCount
            );
            questionsArray = [...questionsArray, ...aiQuestions];
        }
        
        // Build job position string
        let jobPosition = jobRole || 'General Position';
        if (technology) {
            jobPosition = `${jobPosition} - ${technology}`;
        }
        if (company) {
            jobPosition = `${jobPosition} at ${company}`;
        }

        // Build job description
        const jobDescription = buildJobDescription(category, difficulty, jobRole, company, technology);

        // Create mock interview record
        const mockId = uuidv4();
        
        const interviewRecord = await db.insert(MockInterview)
            .values({
                mockId: mockId,
                jsonMockResp: JSON.stringify(questionsArray),
                jobPosition: jobPosition,
                jobDesc: jobDescription,
                jobExperience: difficulty,
                createdBy: userEmail,
                createdAt: new Date().toISOString(),
            })
            .returning({ mockId: MockInterview.mockId });

        if (!interviewRecord || interviewRecord.length === 0) {
            return NextResponse.json(
                { error: 'Failed to create interview session' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            mockId: interviewRecord[0].mockId,
            questionsCount: questionsArray.length,
            jobPosition: jobPosition,
            category: category,
            difficulty: difficulty,
            realQuestionsCount: questionsArray.filter(q => q.isRealQuestion).length,
            aiQuestionsCount: questionsArray.filter(q => !q.isRealQuestion).length
        });

    } catch (error) {
        console.error('Error generating interview:', error);
        return NextResponse.json(
            { error: 'Internal server error. Please try again.' },
            { status: 500 }
        );
    }
}

// Helper function to fetch real questions from database
async function fetchRealQuestions(category, difficulty, jobRole, company, technology, limit) {
    try {
        const conditions = [eq(QuestionBank.isRealQuestion, true)];
        
        if (category && category !== 'mixed') {
            conditions.push(eq(QuestionBank.category, category));
        }
        if (difficulty) {
            conditions.push(eq(QuestionBank.difficulty, difficulty));
        }
        if (jobRole) {
            conditions.push(eq(QuestionBank.jobRole, jobRole));
        }
        if (company) {
            conditions.push(eq(QuestionBank.company, company));
        }
        if (technology) {
            conditions.push(eq(QuestionBank.technology, technology));
        }

        const questions = await db.select()
            .from(QuestionBank)
            .where(and(...conditions))
            .orderBy(desc(QuestionBank.verificationStatus), desc(QuestionBank.viewCount))
            .limit(limit);

        return questions;
    } catch (error) {
        console.error('Error fetching real questions:', error);
        return [];
    }
}

// Helper function to generate realistic AI questions
async function generateRealisticQuestions(category, difficulty, jobRole, company, technology, count) {
    const prompt = getRealisticQuestionsPrompt(category, difficulty, jobRole, company, technology, count);

    try {
        console.log("Generating realistic questions with prompt:", prompt);
        
        const result = await chatSession.sendMessage(prompt);
        const responseText = await result.response.text();
        
        // Clean the response to get valid JSON
        let cleanedResponse = responseText.trim();
        cleanedResponse = cleanedResponse.replace(/```json\s*/g, '').replace(/```\s*/g, '');
        
        // Find JSON array in the response
        const jsonMatch = cleanedResponse.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            cleanedResponse = jsonMatch[0];
        }
        
        let aiQuestionsArray;
        try {
            aiQuestionsArray = JSON.parse(cleanedResponse);
        } catch (parseError) {
            console.error('Failed to parse AI response:', parseError);
            console.error('Response was:', cleanedResponse);
            // Return fallback questions
            return [{
                question: `Sample realistic ${category} question for ${jobRole || 'this role'} (${difficulty} level)`,
                answer: `This is a sample answer based on real interview patterns.`,
                isRealQuestion: false,
                questionSource: "AI-Generated (Fallback)"
            }];
        }

        if (!Array.isArray(aiQuestionsArray) || aiQuestionsArray.length === 0) {
            return [{
                question: `Sample realistic ${category} question for ${jobRole || 'this role'} (${difficulty} level)`,
                answer: `This is a sample answer based on real interview patterns.`,
                isRealQuestion: false,
                questionSource: "AI-Generated (Fallback)"
            }];
        }

        return aiQuestionsArray.map(q => ({
            question: q.question,
            answer: q.answer,
            isRealQuestion: false,
            questionSource: q.questionSource || "AI-Generated (Based on Real Patterns)"
        }));

    } catch (error) {
        console.error('Error generating AI questions:', error);
        return [{
            question: `Sample ${category} question for ${jobRole || 'this role'} (${difficulty} level)`,
            answer: `This is a sample answer.`,
            isRealQuestion: false,
            questionSource: "AI-Generated (Error Fallback)"
        }];
    }
}

// Helper function to build job description
function buildJobDescription(category, difficulty, jobRole, company, technology) {
    let jobDescription = "";
    
    if (category === 'hr') {
        jobDescription = `HR and Behavioral interview focusing on real scenarios commonly asked at ${company || 'top companies'}. `;
        if (company) {
            jobDescription += `Interview tailored for ${company} company culture and values. `;
        }
        jobDescription += `Questions assess communication skills, conflict resolution, adaptability, and career motivation based on actual interview patterns.`;
        
    } else if (category === 'technical') {
        jobDescription = `Technical interview based on real questions asked at ${company || 'leading tech companies'}. `;
        if (technology) {
            jobDescription += `Focus on ${technology} technology stack and related concepts. `;
        }
        if (company) {
            jobDescription += `Interview pattern tailored for ${company}'s technical requirements. `;
        }
        jobDescription += `Questions assess coding skills, problem-solving, architecture design, and technical expertise using actual interview formats.`;
        
    } else if (category === 'company-specific') {
        jobDescription = `Company-specific interview for ${company || 'target company'} based on real questions asked by their interviewers. `;
        jobDescription += `Questions assess knowledge about the company, alignment with company values, and specific skills required for the role using documented interview experiences.`;
        
    } else {
        jobDescription = `Comprehensive interview combining real questions from various categories commonly asked at ${company || 'top companies'}. `;
        if (company) {
            jobDescription += `Interview pattern for ${company}. `;
        }
        if (technology) {
            jobDescription += `With focus on ${technology} technology. `;
        }
        jobDescription += `Questions provide a well-rounded assessment based on actual interview experiences.`;
    }
    
    return jobDescription;
}
