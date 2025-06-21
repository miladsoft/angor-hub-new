import { useSeoMeta } from '@unhead/react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bitcoin, Shield, Zap, Globe, Heart, MessageCircle, Code, Users, Target, Lightbulb, TrendingUp, Award } from 'lucide-react';

const About = () => {
  useSeoMeta({
    title: 'About - Angor Hub',
    description: 'Learn about Angor Hub, the decentralized platform for discovering and supporting Bitcoin projects.',
  });

  const features = [
    {
      icon: Bitcoin,
      title: 'Bitcoin Native',
      description: 'Built on Bitcoin technology with full support for both mainnet and testnet networks.',
      gradient: 'from-orange-500 to-yellow-500'
    },
    {
      icon: Shield,
      title: 'Nostr Integration',
      description: 'Powered by Nostr protocol for decentralized identity and censorship-resistant communication.',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Real-time updates and instant interactions with projects and community members.',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Globe,
      title: 'Open Source',
      description: 'Fully open source and transparent, built by the community for the community.',
      gradient: 'from-green-500 to-emerald-500'
    },
    {
      icon: Heart,
      title: 'Social Features',
      description: 'Like, comment, and rate projects using decentralized social protocols.',
      gradient: 'from-red-500 to-rose-500'
    },
    {
      icon: MessageCircle,
      title: 'Community Driven',
      description: 'Connect with founders, investors, and enthusiasts in the Bitcoin ecosystem.',
      gradient: 'from-indigo-500 to-purple-500'
    }
  ];

  const stats = [
    { label: 'Active Projects', value: '1,200+', icon: TrendingUp },
    { label: 'Total Investment', value: '$2.4M', icon: Bitcoin },
    { label: 'Community Members', value: '15K+', icon: Users },
    { label: 'Networks Supported', value: '2', icon: Globe }
  ];

  const team = [
    {
      name: 'Satoshi Nakamoto',
      role: 'Visionary',
      avatar: '/avatars/satoshi.jpg',
      description: 'The original Bitcoin creator who inspired this project.'
    },
    {
      name: 'Angor Team',
      role: 'Core Developers',
      avatar: '/avatars/team.jpg',
      description: 'Building the future of decentralized project funding.'
    },
    {
      name: 'Community',
      role: 'Contributors',
      avatar: '/avatars/community.jpg',
      description: 'Open source contributors from around the world.'
    }
  ];

  const roadmap = [
    {
      quarter: 'Q1 2025',
      title: 'Platform Launch',
      description: 'Initial launch with basic project browsing and Nostr integration',
      status: 'completed'
    },
    {
      quarter: 'Q2 2025',
      title: 'Social Features',
      description: 'Advanced commenting, rating, and community features',
      status: 'current'
    },
    {
      quarter: 'Q3 2025',
      title: 'Mobile Apps',
      description: 'Native iOS and Android applications',
      status: 'planned'
    },
    {
      quarter: 'Q4 2025',
      title: 'Advanced Analytics',
      description: 'Comprehensive project analytics and insights',
      status: 'planned'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-blue-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
            <span className="text-primary-foreground font-bold text-3xl">A</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground via-primary to-blue-600 bg-clip-text text-transparent">
            About Angor Hub
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed">
            Empowering the future of Bitcoin project funding through decentralized technology, 
            community collaboration, and innovative social features.
          </p>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
          <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-2xl">Our Mission</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                To create a decentralized ecosystem where innovative Bitcoin projects can thrive, 
                connecting visionary founders with passionate investors and supporters through 
                transparent, censorship-resistant technology.
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <Lightbulb className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-2xl">Our Vision</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                A world where groundbreaking Bitcoin innovations receive the support they deserve, 
                fostering a thriving ecosystem of decentralized applications, tools, and services 
                that advance the Bitcoin revolution.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="text-center group hover:shadow-lg transition-all duration-300 hover:scale-105">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                    {stat.value}
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Features */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center mb-4">Powerful Features</h2>
          <p className="text-xl text-muted-foreground text-center mb-16 max-w-3xl mx-auto">
            Built with cutting-edge technology to provide the best experience for both project creators and supporters.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="group hover:shadow-xl transition-all duration-300 hover:scale-105 border-0 bg-gradient-to-br from-card to-muted/20">
                  <CardHeader>
                    <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Team Section */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center mb-4">Our Team</h2>
          <p className="text-xl text-muted-foreground text-center mb-16 max-w-3xl mx-auto">
            Passionate individuals working together to revolutionize Bitcoin project funding.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="text-center group hover:shadow-lg transition-all duration-300">
                <CardContent className="pt-8">
                  <Avatar className="w-24 h-24 mx-auto mb-6 group-hover:scale-110 transition-transform">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-blue-600 text-white">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-semibold mb-2">{member.name}</h3>
                  <Badge variant="secondary" className="mb-4">{member.role}</Badge>
                  <p className="text-muted-foreground">{member.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Roadmap */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center mb-4">Roadmap</h2>
          <p className="text-xl text-muted-foreground text-center mb-16 max-w-3xl mx-auto">
            Our journey towards building the ultimate Bitcoin project platform.
          </p>
          <div className="space-y-8">
            {roadmap.map((item, index) => (
              <Card key={index} className={`relative overflow-hidden ${
                item.status === 'completed' ? 'border-green-500/50 bg-green-50/50 dark:bg-green-900/10' :
                item.status === 'current' ? 'border-blue-500/50 bg-blue-50/50 dark:bg-blue-900/10' :
                'border-muted'
              }`}>
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className={`w-4 h-4 rounded-full ${
                        item.status === 'completed' ? 'bg-green-500' :
                        item.status === 'current' ? 'bg-blue-500 animate-pulse' :
                        'bg-muted'
                      }`} />
                      <Badge variant={
                        item.status === 'completed' ? 'default' :
                        item.status === 'current' ? 'default' :
                        'secondary'
                      }>
                        {item.quarter}
                      </Badge>
                    </div>
                    {item.status === 'completed' && (
                      <Award className="w-6 h-6 text-green-500" />
                    )}
                  </div>
                  <h3 className="text-2xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Technology Stack */}
        <Card className="mb-20 bg-gradient-to-br from-card to-muted/20">
          <CardHeader>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 rounded-lg flex items-center justify-center">
                <Code className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-3xl">Built With Modern Technology</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[
                'React 18', 'TypeScript', 'Tailwind CSS', 'Nostr Protocol', 'Bitcoin',
                'Vite', 'shadcn/ui', 'Zustand', 'Lucide Icons', 'Next Themes'
              ].map((tech, index) => (
                <Badge key={index} variant="secondary" className="text-center py-2 px-4 hover:bg-primary/10 transition-colors">
                  {tech}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contact & Community */}
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-6">Join Our Community</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Be part of the revolution. Connect with us and help shape the future of Bitcoin project funding.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {[
              { name: 'GitHub', url: 'https://github.com/angor-io/angor-hub', icon: Code },
              { name: 'Twitter', url: 'https://twitter.com/angor_io', icon: MessageCircle },
              { name: 'Website', url: 'https://angor.io', icon: Globe },
              { name: 'Community', url: '#', icon: Users }
            ].map((link, index) => {
              const Icon = link.icon;
              return (
                <Button key={index} variant="outline" size="lg" className="group" asChild>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    <Icon className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                    {link.name}
                  </a>
                </Button>
              );
            })}
          </div>
          <Badge variant="outline" className="px-6 py-3 text-lg">
            Built with ❤️ by the Bitcoin community
          </Badge>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default About;
