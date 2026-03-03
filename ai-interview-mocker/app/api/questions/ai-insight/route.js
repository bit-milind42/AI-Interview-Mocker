import { NextResponse } from 'next/server';
import { chatSession } from "@/utils/OpenRouterAI";
import { getAiInsightPrompt } from "@/utils/prompts";

export async function POST(req) {
    try {
        const { question } = await req.json();

        if (!question) {
            return NextResponse.json(
                { error: 'Question is required' },
                { status: 400 }
            );
        }

        const prompt = getAiInsightPrompt(question);

        const result = await chatSession.sendMessage(prompt);
        const analysis = await result.response.text();

        return NextResponse.json({
            analysis,
            keyPoints: [
                "Focus on problem-solving approach",
                "Explain your thought process clearly", 
                "Consider edge cases and optimization",
                "Ask clarifying questions if needed"
            ],
            commonMistakes: [
                "Jumping to solution without understanding",
                "Not considering edge cases",
                "Poor time complexity analysis"
            ],
            similarCompanies: ["Google", "Meta", "Amazon", "Microsoft"],
            difficulty: "Medium",
            tips: "Practice similar problems and explain your approach step by step"
        });

    } catch (error) {
        console.error('Error generating AI insight:', error);
        return NextResponse.json(
            { error: 'Failed to generate AI insight' },
            { status: 500 }
        );
    }
}
