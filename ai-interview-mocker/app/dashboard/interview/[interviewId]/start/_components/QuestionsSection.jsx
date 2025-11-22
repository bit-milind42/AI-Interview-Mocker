import { Lightbulb, Volume2 } from "lucide-react";
import react from "react";

function QuestionsSection({ mockInterviewQuestions, activeQuestionIndex }) {
  const textToSpeech = (text) => {
    if ('speechSynthesis' in window ) {
      const speech=new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(speech);
    }
    else {
      alert('Your browser does not support text to speech');
    }
    
  };
  return mockInterviewQuestions && Array.isArray(mockInterviewQuestions) && mockInterviewQuestions.length > 0 && (
    <div className="p-5 border rounded-lg my-10">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {mockInterviewQuestions.map((question, index) => (
          <h2 key={index} className={`p-2 bg-secondary rounded-full text-xs md:text-sm text-center cursor-pointer ${activeQuestionIndex == index && 'bg-primary text-white'}`}>Question #{index + 1}</h2>
        ))}
        
      </div>
      <h2 className="my-5 text-md md:text-lg">
          {mockInterviewQuestions[activeQuestionIndex]?.question}
        </h2>
        <Volume2 className="cursor-pointer" onClick={()=> textToSpeech(mockInterviewQuestions[activeQuestionIndex]?.question)}/>
        <div className="border rounded-lg p-5 bg-gray-200 mt-20">
          <h2 className="flex gap-2 items-center text-gray-600">
            <Lightbulb/>
            <strong>
              NOTE:
            </strong>
          </h2>
          <h2 className="text-sm my-2 text-gray-600">
            {process.env.NEXT_PUBLIC_QUESTION_NOTE}
          </h2>

        </div>
    </div>
  );
}
export default QuestionsSection;