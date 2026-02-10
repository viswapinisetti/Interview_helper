import { useInterviews } from "@/hooks/use-interviews";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Loader2, ArrowLeft, ArrowRight, Calendar, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function HistoryPage() {
  const { data: interviews, isLoading } = useInterviews();

  const getStatusColor = (isComplete: boolean) => {
    return isComplete ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700";
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-display font-bold">Interview History</h1>
          <p className="text-muted-foreground">Review your past performance and track your progress.</p>
        </div>
      </div>

      <div className="grid gap-6">
        {interviews && interviews.length > 0 ? (
          interviews.map((interview: any, index: number) => (
            <motion.div
              key={interview.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-lg">{interview.role}</h3>
                        <Badge variant="outline" className="text-xs">{interview.difficulty}</Badge>
                        {interview.evaluation ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200">
                            <CheckCircle className="w-3 h-3 mr-1" /> Completed
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-gray-100 text-gray-800 hover:bg-gray-200">
                            <XCircle className="w-3 h-3 mr-1" /> Pending
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground gap-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(interview.createdAt), 'MMMM d, yyyy • h:mm a')}
                        </span>
                        <span>{interview.questions.length} questions</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      {interview.evaluation && (
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${interview.evaluation.score >= 70 ? 'text-green-600' : 'text-orange-600'}`}>
                            {interview.evaluation.score}
                          </div>
                          <div className="text-xs text-muted-foreground font-medium uppercase">Score</div>
                        </div>
                      )}
                      
                      <Link href={`/interview/${interview.id}`}>
                        <Button variant={interview.evaluation ? "outline" : "default"}>
                          {interview.evaluation ? "View Results" : "Continue"} <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 border-2 border-dashed rounded-xl bg-muted/20">
            <h3 className="text-xl font-medium text-muted-foreground">No interviews found</h3>
            <Link href="/generate">
              <Button className="mt-4">Start Your First Interview</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
