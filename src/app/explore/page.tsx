
"use client";

import Header from '@/components/layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockTribes, mockUsers } from '@/lib/mock-data';
import { Rocket, Leaf, Gem, Hash, Flame } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const topics = [
    { name: '#Crypto', posts: '12.5k' },
    { name: '#DeFi', posts: '8.2k' },
    { name: '#NFTs', posts: '23.1k' },
    { name: '#Gaming', posts: '5.6k' },
    { name: '#Art', posts: '18.9k' },
    { name: '#Memes', posts: '42.0k' },
]

export default function ExplorePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8">
        <div className="mx-auto w-full max-w-4xl space-y-8">
            <Card className="text-center bg-card/50 border-primary/20">
                <CardHeader>
                    <CardTitle className="flex items-center justify-center gap-3 text-3xl font-bold text-primary">
                        <Flame className="h-8 w-8" />
                        Explore
                    </CardTitle>
                    <CardDescription className="text-lg">
                        Discover new topics, tribes, and creators.
                    </CardDescription>
                </CardHeader>
            </Card>

            <Tabs defaultValue="topics" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="topics">Topics</TabsTrigger>
                    <TabsTrigger value="tribes">Tribes</TabsTrigger>
                </TabsList>

                <TabsContent value="topics" className="mt-6">
                    <div className="grid gap-4">
                        {topics.map((topic) => (
                           <Card key={topic.name} className="hover:bg-accent/50 transition-colors">
                               <CardContent className="p-4 flex items-center justify-between">
                                   <div className="flex items-center gap-4">
                                        <div className="bg-secondary p-3 rounded-full">
                                           <Hash className="h-5 w-5 text-secondary-foreground" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-lg">{topic.name}</p>
                                            <p className="text-sm text-muted-foreground">{topic.posts} posts</p>
                                        </div>
                                   </div>
                                   <Button variant="outline" size="sm">Follow</Button>
                               </CardContent>
                           </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="tribes" className="mt-6">
                    <div className="space-y-6">
                        {mockTribes.map(tribe => (
                            <Card key={tribe.id}>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-3 text-2xl text-accent">
                                        <tribe.icon className="h-6 w-6"/>
                                        {tribe.name}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <h4 className="font-semibold text-muted-foreground">Top Creators</h4>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                        {mockUsers.slice(0, 4).map(user => (
                                            <Link href={`/profile/${user.username}`} key={user.id} className="group/creator">
                                                <Card className="text-center p-4 hover:border-primary transition-colors">
                                                    <Avatar className="mx-auto h-16 w-16 mb-2">
                                                        <AvatarImage src={user.profilePicUrl} />
                                                        <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                                                    </Avatar>
                                                    <p className="font-semibold truncate group-hover/creator:underline">{user.displayName}</p>
                                                    <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                                                </Card>
                                            </Link>
                                        ))}
                                    </div>
                                    <div className="flex justify-end">
                                        <Button variant="secondary">View Tribe Posts</Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
      </main>
    </div>
  );
}
