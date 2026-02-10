import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useInterview, useEvaluateInterview } from "@/hooks/use-interviews";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, AlertCircle, CheckCircle2, ChevronRight, ChevronLeft, Send, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScoreGauge } from "@/components/score-gauge";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";

export default function InterviewPage() {
  const [, params] = useRoute("/interview/:id");
  const interviewId = parseInt(params?.id || "0");
  
  const { data, isLoading, error } = useInterview(interviewId);
  const evaluateMutation = useEvaluateInterview(interviewId);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  
  const interview = data?.interview;
  const evaluation = data?.evaluation;

  // Initialize answers array when interview loads
  useEffect(() => {
    if (interview && answers.length === 0) {
      setAnswers(new Array(interview.questions.length).fill(""));
    }
  }, [interview]);

  const handleAnswerChange = (value: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = value;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < (interview?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    evaluateMutation.mutate({ userAnswers: answers });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground animate-pulse">Loading interview...</p>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <Alert variant="destructive" className="max-w-lg mx-auto mt-10">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>Failed to load interview data. Please try again later.</AlertDescription>
      </Alert>
    );
  }

  // --- VIEW: RESULTS / EVALUATION ---
  if (evaluation) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <Link href="/">
          <Button variant="ghost" className="mb-2 pl-0">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>

        <Card className="border-t-4 border-t-primary shadow-xl overflow-hidden">
          <div className="bg-gradient-to-b from-primary/5 to-transparent p-8 text-center border-b">
            <h1 className="text-3xl font-display font-bold mb-6">Interview Evaluation</h1>
            <div className="flex justify-center mb-6">
              <ScoreGauge score={evaluation.score} size={160} />
            </div>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Great job completing the interview! Here is your personalized feedback based on the role of <span className="font-semibold text-foreground">{interview.role}</span>.
            </p>
          </div>
          
          <CardContent className="p-8">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <SparklesIcon className="text-primary h-5 w-5" />
              Detailed Feedback
            </h3>
            <div className="prose prose-slate dark:prose-invert max-w-none bg-muted/30 p-6 rounded-xl border">
              <ReactMarkdown>{evaluation.feedback}</ReactMarkdown>
            </div>
            
            <div className="mt-10">
              <h3 className="text-xl font-bold mb-6">Question Breakdown</h3>
              <div className="space-y-6">
                {interview.questions.map((q: string, i: number) => {
                  const analysisItem = evaluation.analysis?.[i];
                  const isCorrect = analysisItem?.isCorrect ?? true;
                  
                  return (
                    <div key={i} className={`bg-card border rounded-lg p-5 shadow-sm border-l-4 ${isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
                      <p className="font-medium text-lg mb-3">
                        <span className="text-primary mr-2">Q{i + 1}.</span> {q}
                      </p>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-muted/50 p-4 rounded-md text-sm">
                          <span className="font-semibold block mb-1 text-muted-foreground uppercase text-xs">Your Answer:</span>
                          <div className={!isCorrect ? "text-red-600 dark:text-red-400 font-medium" : ""}>
                            {evaluation.userAnswers[i] || <span className="italic text-muted-foreground">No answer provided</span>}
                          </div>
                        </div>
                        
                        {!isCorrect && analysisItem?.correctAnswer && (
                          <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-md text-sm border border-green-100 dark:border-green-900/30">
                            <span className="font-semibold block mb-1 text-green-700 dark:text-green-400 uppercase text-xs">Correct Answer / Remark:</span>
                            <div className="text-green-800 dark:text-green-300">
                              {analysisItem.correctAnswer}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {analysisItem?.explanation && (
                        <div className="mt-3 text-sm text-muted-foreground italic">
                          <span className="font-semibold not-italic">Feedback: </span>
                          {analysisItem.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/10 p-6 flex justify-center gap-4">
            <Link href="/generate">
              <Button size="lg" className="shadow-lg">Try Another Interview</Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="lg">Return Home</Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // --- VIEW: INTERVIEW IN PROGRESS ---
  const currentQuestion = interview.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / interview.questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === interview.questions.length - 1;

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {interview.role} Interview • {interview.difficulty}
          </h2>
          <span className="text-sm font-bold text-primary">
            Question {currentQuestionIndex + 1} of {interview.questions.length}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="shadow-lg border-t-4 border-t-primary min-h-[400px] flex flex-col">
            <CardHeader>
              <CardTitle className="text-xl md:text-2xl leading-relaxed font-display">
                {currentQuestion}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <Textarea 
                placeholder="Type your answer here..." 
                className="h-full min-h-[250px] text-lg p-4 resize-none focus-visible:ring-primary/20"
                value={answers[currentQuestionIndex] || ""}
                onChange={(e) => handleAnswerChange(e.target.value)}
              />
            </CardContent>
            <CardFooter className="flex justify-between border-t bg-muted/10 p-6">
              <Button 
                variant="outline" 
                onClick={handlePrev} 
                disabled={currentQuestionIndex === 0}
              >
                <ChevronLeft className="mr-2 h-4 w-4" /> Previous
              </Button>

              {isLastQuestion ? (
                <Button 
                  onClick={handleSubmit} 
                  disabled={evaluateMutation.isPending}
                  className="bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-200"
                >
                  {evaluateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Evaluating...
                    </>
                  ) : (
                    <>
                      Submit Interview <CheckCircle2 className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </CardFooter>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function SparklesIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
  );
}
