import { db } from "@/utils/db";
import { QuestionBank } from "@/utils/schema";
import { NextResponse } from "next/server";
import { chatSession } from "@/utils/OpenRouterAI";
import { getGenerateQuestionsPrompt } from "@/utils/prompts";

export async function POST(request) {
    try {
        const { category, difficulty, jobRole, company, technology, count = 5 } = await request.json();

        let prompt = getGenerateQuestionsPrompt(category, difficulty, jobRole, company, technology, count);

        console.log('Sending prompt to Gemini:', prompt);
        
        const result = await chatSession.sendMessage(prompt);
        const response = result.response.text();
        
        console.log('Gemini response:', response);
        
        // Parse the JSON response
        let generatedQuestions;
        try {
            // Clean the response - remove markdown code blocks and any extra text
            let cleanResponse = response.trim();
            
            // Find JSON array in the response
            const jsonMatch = cleanResponse.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                cleanResponse = jsonMatch[0];
            } else {
                // If no array found, try to extract from code blocks
                cleanResponse = cleanResponse.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
            }
            
            generatedQuestions = JSON.parse(cleanResponse);
            
            // Validate that it's an array
            if (!Array.isArray(generatedQuestions)) {
                throw new Error('Response is not an array');
            }
            
            // Validate each question has required fields
            generatedQuestions = generatedQuestions.map(q => ({
                question: q.question || 'Generated question',
                answer: q.answer || 'Generated answer',
                tags: Array.isArray(q.tags) ? q.tags : [],
                estimatedTime: q.estimatedTime || '5 minutes'
            }));
            
        } catch (parseError) {
            console.error('Failed to parse AI response:', parseError);
            console.error('Raw response:', response);
            
            // Fallback questions if parsing fails
            generatedQuestions = [{
                question: `Sample ${category} question for ${jobRole || 'this role'} (${difficulty} level)`,
                answer: `This is a sample answer. The AI response could not be parsed properly.`,
                tags: [category, difficulty],
                estimatedTime: '5 minutes'
            }];
        }

        // Store questions in database
        const questionsToInsert = generatedQuestions.map(q => ({
            question: q.question,
            answer: q.answer,
            category,
            difficulty,
            jobRole: jobRole || null,
            technology: technology || null,
            company: company || null,
            tags: JSON.stringify(q.tags || []),
            estimatedTime: q.estimatedTime || '5 minutes'
        }));

        const insertedQuestions = await db.insert(QuestionBank)
            .values(questionsToInsert)
            .returning();

        return NextResponse.json({
            success: true,
            questions: insertedQuestions.map(q => ({
                ...q,
                tags: JSON.parse(q.tags)
            }))
        });

    } catch (error) {
        console.error('Error generating questions:', error);
        return NextResponse.json(
            { error: "Failed to generate questions: " + error.message }, 
            { status: 500 }
        );
    }
}
