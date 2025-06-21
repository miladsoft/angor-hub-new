import { useState } from 'react';
import { Heart, MessageCircle, Star, TrendingUp, Calendar, DollarSign, Users } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { IndexedProject, useAngorStore } from '@/services/angorService';
import { useCurrentUser } from '@/hooks/useCurrentUser';

interface ProjectCardProps {
  project: IndexedProject;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  const [commentText, setCommentText] = useState('');
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [userRating, setUserRating] = useState(project.userRating || 0);
  
  const { likeProject, unlikeProject, addComment, rateProject, likeComment } = useAngorStore();
  const currentUser = useCurrentUser();

  const handleLike = async () => {
    if (!currentUser) return;
    
    if (project.isLiked) {
      await unlikeProject(project.projectIdentifier);
    } else {
      await likeProject(project.projectIdentifier);
    }
  };

  const handleComment = async () => {
    if (!currentUser || !commentText.trim()) return;
    
    await addComment(project.projectIdentifier, commentText);
    setCommentText('');
  };

  const handleRating = async (rating: number) => {
    if (!currentUser) return;
    
    setUserRating(rating);
    await rateProject(project.projectIdentifier, rating);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 border-border/50 hover:border-border">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={project.profile?.picture || project.metadata?.picture} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {(project.profile?.name || project.metadata?.name || 'Unknown').charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
                {project.profile?.name || project.metadata?.name || 'Unnamed Project'}
              </h3>
              <p className="text-sm text-muted-foreground">
                by {project.founderKey.slice(0, 8)}...{project.founderKey.slice(-8)}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 cursor-pointer transition-colors ${
                  star <= userRating
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-gray-300 hover:text-yellow-400'
                }`}
                onClick={() => handleRating(star)}
              />
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        <p className="text-muted-foreground mb-4 line-clamp-3">
          {project.profile?.about || project.metadata?.about || project.details?.content || 'No description available.'}
        </p>

        {/* Project Stats */}
        {project.stats && (
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center space-x-2 text-sm">
              <DollarSign className="w-4 h-4 text-green-500" />
              <span className="text-muted-foreground">Invested:</span>
              <span className="font-medium">{formatAmount(project.stats.amountInvested)}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <Users className="w-4 h-4 text-blue-500" />
              <span className="text-muted-foreground">Investors:</span>
              <span className="font-medium">{project.stats.investorCount}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center space-x-1">
            <Calendar className="w-4 h-4" />
            <span>Block {project.createdOnBlock}</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            {project.projectIdentifier.slice(0, 8)}...
          </Badge>
        </div>
      </CardContent>

      <CardFooter className="pt-4 border-t border-border/50">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={`flex items-center space-x-2 ${
                project.isLiked ? 'text-red-500 hover:text-red-600' : 'text-muted-foreground hover:text-red-500'
              }`}
              disabled={!currentUser}
            >
              <Heart className={`w-4 h-4 ${project.isLiked ? 'fill-red-500' : ''}`} />
              <span>{project.likes || 0}</span>
            </Button>

            <Dialog open={isCommentsOpen} onOpenChange={setIsCommentsOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center space-x-2 text-muted-foreground hover:text-primary"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{project.comments?.length || 0}</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Comments</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-4">
                  {/* Add Comment */}
                  {currentUser && (
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Write a comment..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        className="min-h-[80px]"
                      />
                      <Button onClick={handleComment} disabled={!commentText.trim()}>
                        Post Comment
                      </Button>
                    </div>
                  )}

                  <Separator />

                  {/* Comments List */}
                  <div className="space-y-4">
                    {project.comments?.map((comment) => (
                      <div key={comment.id} className="space-y-2">
                        <div className="flex items-start space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="text-xs">
                              {comment.author.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-sm">
                                {comment.author.slice(0, 8)}...{comment.author.slice(-8)}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(comment.createdAt / 1000)}
                              </span>
                            </div>
                            <p className="text-sm mt-1">{comment.content}</p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => likeComment(project.projectIdentifier, comment.id)}
                              className={`mt-2 text-xs ${
                                comment.isLiked ? 'text-red-500' : 'text-muted-foreground'
                              }`}
                              disabled={!currentUser}
                            >
                              <Heart className={`w-3 h-3 mr-1 ${comment.isLiked ? 'fill-red-500' : ''}`} />
                              {comment.likes}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {(!project.comments || project.comments.length === 0) && (
                      <p className="text-center text-muted-foreground py-8">
                        No comments yet. Be the first to comment!
                      </p>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center space-x-2"
          >
            <TrendingUp className="w-4 h-4" />
            <span>View Project</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default ProjectCard;
