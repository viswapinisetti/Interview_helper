import { Link } from "wouter";
import { useInterviews } from "@/hooks/use-interviews";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, History, ArrowRight, BookOpen, Trophy } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: interviews, isLoading } = useInterviews();

  // Helper to get color for difficulty badge
  const getDifficultyColor = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'easy': return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'medium': return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100';
      case 'hard': return 'bg-red-100 text-red-700 hover:bg-red-100';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Welcome Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-8 rounded-3xl shadow-lg shadow-primary/20"
      >
        <div>
          <h1 className="text-3xl font-display font-bold">Ready to Practice?</h1>
          <p className="text-primary-foreground/80 mt-2 max-w-lg">
            Start a new AI-generated interview session tailored to your desired role.
          </p>
        </div>
        <Link href="/generate">
          <Button size="lg" variant="secondary" className="shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
            <Plus className="mr-2 h-5 w-5" />
            Start New Interview
          </Button>
        </Link>
      </motion.div>

      {/* Stats / Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Interviews</CardTitle>
            <History className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold">{interviews?.length || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">Lifetime sessions</p>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold">
                {interviews && interviews.length > 0 
                  ? Math.round(interviews.reduce((acc: number, curr: any) => acc + (curr.evaluation?.score || 0), 0) / interviews.filter((i: any) => i.evaluation).length) || 0
                  : "-"}
              </div>
            )}
            <p className="text-xs text-muted-foreground">Based on evaluated sessions</p>
          </CardContent>
        </Card>
        <Card className="bg-muted/30 border-dashed border-2 flex items-center justify-center p-6 hover:bg-muted/50 transition-colors cursor-pointer group">
          <Link href="/history">
            <div className="flex items-center gap-2 text-muted-foreground group-hover:text-primary transition-colors">
              <BookOpen className="h-5 w-5" />
              <span className="font-medium">View Full History</span>
            </div>
          </Link>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-display font-bold">Recent Interviews</h2>
          <Link href="/history">
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : !interviews?.length ? (
          <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
            <div className="bg-muted/50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
              <History className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">No interviews yet</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mt-2">
              Generate your first interview to start practicing and getting feedback.
            </p>
            <Link href="/generate">
              <Button className="mt-6" variant="outline">Create Interview</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
            {interviews.slice(0, 4).map((interview: any, index: number) => (
              <motion.div
                key={interview.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={`/interview/${interview.id}`}>
                  <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer border-l-4 border-l-primary/0 hover:border-l-primary h-full">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg font-bold text-balance mb-1">
                            {interview.role}
                          </CardTitle>
                          <CardDescription>
                            {format(new Date(interview.createdAt), 'PPP')}
                          </CardDescription>
                        </div>
                        <Badge variant="secondary" className={getDifficultyColor(interview.difficulty)}>
                          {interview.difficulty}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center">
                        <div className="text-sm text-muted-foreground">
                          {interview.questions.length} Questions
                        </div>
                        {interview.evaluation ? (
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-muted-foreground">Score:</span>
                            <span className={`font-bold ${interview.evaluation.score >= 70 ? 'text-green-600' : 'text-orange-600'}`}>
                              {interview.evaluation.score}/100
                            </span>
                          </div>
                        ) : (
                          <Badge variant="outline" className="text-xs">
                            Not Evaluated
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
