import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { 
  Heart, 
  MessageCircle, 
  Star, 
  Share2,
  Calendar, 
  DollarSign, 
  Users, 
  TrendingUp,
  ExternalLink,
  ArrowLeft,
  Copy,
  Github,
  Globe,
  Mail,
  Twitter,
  Bookmark
} from 'lucide-react';
import { useAngorStore } from '@/services/angorService';
import { useCurrentUser } from '@/hooks/useCurrentUser';

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const { fetchProject, fetchProjectStats, likeProject, unlikeProject, addComment, rateProject } = useAngorStore();
  const currentUser = useCurrentUser();

  useEffect(() => {
    const loadProject = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const projectData = await fetchProject(id);
        setProject(projectData);
        
        // Load additional stats
        if (projectData) {
          const stats = await fetchProjectStats(id);
          setProject(prev => prev ? { ...prev, stats } : null);
        }
      } catch (error) {
        console.error('Error loading project:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [id, fetchProject, fetchProjectStats]);

  useSeoMeta({
    title: project ? `${project.profile?.name || 'Project'} - Angor Hub` : 'Project Details - Angor Hub',
    description: project?.profile?.about || 'Discover innovative Bitcoin projects on Angor Hub',
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-muted-foreground">Loading project details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <h1 className="text-2xl font-bold mb-4">Project Not Found</h1>
            <p className="text-muted-foreground mb-8">The project you're looking for doesn't exist or has been removed.</p>
            <Button asChild>
              <Link to="/">Back to Projects</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleLike = async () => {
    if (!currentUser) return;
    
    if (project.isLiked) {
      await unlikeProject(project.projectIdentifier);
    } else {
      await likeProject(project.projectIdentifier);
    }
    
    setProject(prev => ({
      ...prev,
      isLiked: !prev.isLiked,
      likes: prev.isLiked ? (prev.likes || 1) - 1 : (prev.likes || 0) + 1
    }));
  };

  const handleComment = async () => {
    if (!currentUser || !commentText.trim()) return;
    
    await addComment(project.projectIdentifier, commentText);
    setCommentText('');
    // Refresh comments (in real app, this would be handled by the store)
  };

  const handleRating = async (rating) => {
    if (!currentUser) return;
    
    setUserRating(rating);
    await rateProject(project.projectIdentifier, rating);
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const copyProjectUrl = () => {
    navigator.clipboard.writeText(window.location.href);
    // Show toast notification in real app
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button variant="ghost" className="mb-6" asChild>
          <Link to="/">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Projects
          </Link>
        </Button>

        <div className="max-w-6xl mx-auto">
          {/* Project Header */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-6">
                  <Avatar className="w-20 h-20 border-2 border-primary/20">
                    <AvatarImage src={project.profile?.picture || project.metadata?.picture} />
                    <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-blue-600 text-white">
                      {(project.profile?.name || project.metadata?.name || 'P').charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold mb-3">
                      {project.profile?.name || project.metadata?.name || 'Unnamed Project'}
                    </h1>
                    <p className="text-muted-foreground mb-4 text-lg leading-relaxed">
                      {project.profile?.about || project.metadata?.about || project.details?.content || 'No description available.'}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span>Created: Block {project.createdOnBlock}</span>
                      <Separator orientation="vertical" className="h-4" />
                      <span>Founder: {project.founderKey.slice(0, 8)}...{project.founderKey.slice(-8)}</span>
                      <Separator orientation="vertical" className="h-4" />
                      <Badge variant="outline">
                        {project.projectIdentifier.slice(0, 8)}...
                      </Badge>
                    </div>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center space-x-3">
                  <Button
                    variant={isBookmarked ? "default" : "outline"}
                    size="sm"
                    onClick={() => setIsBookmarked(!isBookmarked)}
                  >
                    <Bookmark className={`w-4 h-4 mr-2 ${isBookmarked ? 'fill-current' : ''}`} />
                    {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={copyProjectUrl}>
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="comments">Comments ({project.comments?.length || 0})</TabsTrigger>
                  <TabsTrigger value="investments">Investments</TabsTrigger>
                  <TabsTrigger value="updates">Updates</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Project Description</CardTitle>
                    </CardHeader>
                    <CardContent className="prose dark:prose-invert max-w-none">
                      <p className="text-muted-foreground leading-relaxed">
                        {project.content || project.profile?.about || project.metadata?.about || 
                         'This project is building innovative solutions on the Bitcoin network. More details will be available soon.'}
                      </p>
                    </CardContent>
                  </Card>

                  {/* Social Links */}
                  {project.externalIdentities && project.externalIdentities.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle>External Links</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-3">
                          {project.externalIdentities.map((identity, index) => {
                            const getIcon = (platform) => {
                              switch (platform.toLowerCase()) {
                                case 'github': return Github;
                                case 'twitter': return Twitter;
                                case 'email': return Mail;
                                default: return Globe;
                              }
                            };
                            const Icon = getIcon(identity.platform);
                            
                            return (
                              <Button key={index} variant="outline" size="sm" asChild>
                                <a href={`https://${identity.platform}.com/${identity.username}`} target="_blank" rel="noopener noreferrer">
                                  <Icon className="w-4 h-4 mr-2" />
                                  {identity.platform}: @{identity.username}
                                  {identity.verified && <span className="ml-1 text-green-500">✓</span>}
                                </a>
                              </Button>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="comments" className="space-y-6">
                  {/* Add Comment */}
                  {currentUser && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Add a Comment</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <Textarea
                          placeholder="Share your thoughts about this project..."
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          className="min-h-[100px]"
                        />
                        <Button onClick={handleComment} disabled={!commentText.trim()}>
                          Post Comment
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  {/* Comments List */}
                  <div className="space-y-4">
                    {project.comments?.map((comment) => (
                      <Card key={comment.id}>
                        <CardContent className="pt-6">
                          <div className="flex items-start space-x-4">
                            <Avatar>
                              <AvatarFallback>
                                {comment.author.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="font-medium">
                                  {comment.author.slice(0, 8)}...{comment.author.slice(-8)}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(comment.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-muted-foreground mb-3">{comment.content}</p>
                              <Button
                                variant="ghost"
                                size="sm"
                                className={comment.isLiked ? 'text-red-500' : 'text-muted-foreground'}
                              >
                                <Heart className={`w-4 h-4 mr-1 ${comment.isLiked ? 'fill-red-500' : ''}`} />
                                {comment.likes}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )) || (
                      <div className="text-center py-12 text-muted-foreground">
                        <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No comments yet. Be the first to share your thoughts!</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="investments" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Investments</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-12 text-muted-foreground">
                        <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Investment data will be loaded from the API</p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="updates" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Project Updates</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-12 text-muted-foreground">
                        <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No updates posted yet</p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Project Stats */}
              {project.stats && (
                <Card>
                  <CardHeader>
                    <CardTitle>Project Statistics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Total Investment</span>
                      <span className="font-semibold">{formatAmount(project.stats.amountInvested)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Investors</span>
                      <span className="font-semibold">{project.stats.investorCount}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Amount Spent</span>
                      <span className="font-semibold">{formatAmount(project.stats.amountSpentSoFarByFounder)}</span>
                    </div>
                    {project.stats.amountInPenalties > 0 && (
                      <div className="flex justify-between items-center text-red-600">
                        <span className="text-sm">Penalties</span>
                        <span className="font-semibold">{formatAmount(project.stats.amountInPenalties)}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Social Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Community Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Like Button */}
                  <Button
                    variant={project.isLiked ? "default" : "outline"}
                    className="w-full"
                    onClick={handleLike}
                    disabled={!currentUser}
                  >
                    <Heart className={`w-4 h-4 mr-2 ${project.isLiked ? 'fill-current' : ''}`} />
                    {project.isLiked ? 'Liked' : 'Like'} ({project.likes || 0})
                  </Button>

                  {/* Rating */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Rate this project</label>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-6 h-6 cursor-pointer transition-colors ${
                            star <= userRating
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300 hover:text-yellow-400'
                          } ${!currentUser ? 'cursor-not-allowed opacity-50' : ''}`}
                          onClick={() => currentUser && handleRating(star)}
                        />
                      ))}
                    </div>
                  </div>

                  {!currentUser && (
                    <p className="text-xs text-muted-foreground">
                      Login to like, rate, and comment on projects
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Quick Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Project ID</span>
                    <Badge variant="outline" className="text-xs">
                      {project.projectIdentifier.slice(0, 12)}...
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transaction</span>
                    <Button variant="ghost" size="sm" className="h-auto p-0 text-xs" asChild>
                      <a href={`https://blockstream.info/tx/${project.trxId}`} target="_blank" rel="noopener noreferrer">
                        {project.trxId.slice(0, 8)}...
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                    </Button>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Creation Block</span>
                    <span className="font-mono">{project.createdOnBlock}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProjectDetails;
