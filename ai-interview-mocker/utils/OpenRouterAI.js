const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

export const chatSession = {
    async sendMessage(prompt) {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
                "X-Title": "AI Interview Mocker"
            },
            body: JSON.stringify({
                "model": "anthropic/claude-3.5-sonnet",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are an expert interview coach and HR professional. Generate realistic, relevant interview questions based on the job position, description, and experience level provided. Always return responses in valid JSON format with 'question' and 'answer' fields. Make questions progressively challenging based on experience level."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "temperature": 1,
                "top_p": 0.95,
                "max_tokens": 2000
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`OpenRouter API error: ${errorData.error?.message || 'Unknown error'}`);
        }

        const data = await response.json();
        
        return {
            response: {
                text: () => data.choices[0].message.content
            }
        };
    }
};
