"use client";
import { db } from '@/utils/db';
import { MockInterview } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import React, { useEffect } from 'react'
import Webcam from "react-webcam";
import { useState } from 'react';
import QuestionsSection from './_components/QuestionsSection';
import RecordAnswerSection from './_components/RecordAnswerSection';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

function StartInterview({params}) {
    const unwrappedParams = React.use(params);
    const [interviewData, setInterviewData] = React.useState();
    const [mockInterviewQuestion, setMockInterviewQuestion] = React.useState([]);
    const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
    useEffect(() => {
        GetInterviewDetails();
    }, []);

    const GetInterviewDetails=async()=>{
        try {
            const result = await db.select().from(MockInterview).where(eq(MockInterview.mockId, unwrappedParams.interviewId));
            console.log('Interview result:', result);
            
            if (!result || result.length === 0) {
                console.error('No interview found');
                setMockInterviewQuestion([]);
                return;
            }
            
            let jsonMockResp = result[0].jsonMockResp;
            console.log('Raw jsonMockResp type:', typeof jsonMockResp);
            console.log('Raw jsonMockResp value:', jsonMockResp);
            
            // Handle if it's a string that needs parsing
            if (typeof jsonMockResp === 'string') {
                try {
                    jsonMockResp = JSON.parse(jsonMockResp);
                    console.log('After first parse:', typeof jsonMockResp, jsonMockResp);
                } catch (e) {
                    console.error('First parse failed:', e);
                }
            }
            
            // If it's still a string (double-stringified), parse again
            if (typeof jsonMockResp === 'string') {
                try {
                    jsonMockResp = JSON.parse(jsonMockResp);
                    console.log('After second parse:', typeof jsonMockResp, jsonMockResp);
                } catch (e) {
                    console.error('Second parse failed:', e);
                }
            }
            
            console.log('Final parsed questions:', jsonMockResp);
            console.log('Is array?', Array.isArray(jsonMockResp));
            
            // Ensure it's an array
            if (Array.isArray(jsonMockResp)) {
                setMockInterviewQuestion(jsonMockResp);
            } else {
                console.error('Questions data is not an array:', jsonMockResp);
                console.error('Type:', typeof jsonMockResp);
                console.error('Keys:', Object.keys(jsonMockResp || {}));
                setMockInterviewQuestion([]);
            }
            
            setInterviewData(result[0]);
        } catch (error) {
            console.error('Error getting interview details:', error);
            setMockInterviewQuestion([]);
        }
    }

    return(
        <div>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-10'>
{/* questions */}
<QuestionsSection mockInterviewQuestions={mockInterviewQuestion}
activeQuestionIndex={activeQuestionIndex}
/>


{/* Video/ Audio Recording */}
<RecordAnswerSection
mockInterviewQuestions={mockInterviewQuestion}
activeQuestionIndex={activeQuestionIndex}
interviewData={interviewData}
/>
            </div>
            <div className='flex justify-end gap-6'>
                {activeQuestionIndex >0 && <Button onClick={()=>setActiveQuestionIndex(activeQuestionIndex-1)}>Previous Question</Button>}
                {activeQuestionIndex!= mockInterviewQuestion?.length-1 && <Button onClick={() => setActiveQuestionIndex(activeQuestionIndex+1)}>Next Question</Button>}
                {activeQuestionIndex == mockInterviewQuestion?.length-1 && <Link href={'/dashboard/interview/'+interviewData?.mockId+"/feedback"}><Button>End Question</Button></Link>}
            </div>
        </div>
    )
}

export default StartInterview