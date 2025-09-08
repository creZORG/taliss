
'use client';

import type { UserProfile } from "@/lib/user-service";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Crown, Shield } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface TribeLeaderboardProps {
    title: string;
    description: string;
    members: UserProfile[];
    chief?: UserProfile | null;
    mockScoreType: 'gifts' | 'engagement';
}

export default function TribeLeaderboard({ title, description, members, chief, mockScoreType }: TribeLeaderboardProps) {

    // Mock scores for display purposes
    const getMockScore = (index: number) => {
        if (mockScoreType === 'gifts') {
            return (10 - index) * 50 + Math.floor(Math.random() * 20);
        }
        return (10 - index) * 100 + Math.floor(Math.random() * 50);
    }
    
    // Sort members for display, ensuring chief is always at the top
    const sortedMembers = [...members].sort((a, b) => {
        if (a.uid === chief?.uid) return -1;
        if (b.uid === chief?.uid) return 1;
        // In a real scenario, this would sort by score
        return 0; 
    });


    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {sortedMembers.slice(0, 5).map((member, index) => {
                        const isChief = member.uid === chief?.uid;
                        const rank = index + 1;
                        const score = getMockScore(index);

                        return (
                            <div key={member.uid} className="flex items-center gap-4 p-2 rounded-md hover:bg-secondary">
                                <span className={cn(
                                    "font-bold text-lg w-6 text-center",
                                    rank === 1 && "text-amber-500",
                                    rank === 2 && "text-slate-400",
                                    rank === 3 && "text-amber-700",
                                )}>
                                    {rank}
                                </span>
                                <Link href={`/profile/${member.username}`} className="flex items-center gap-3 flex-1">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={member.photoURL} />
                                        <AvatarFallback>{member.displayName?.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold flex items-center gap-1.5">
                                            {member.displayName}
                                            {isChief && <Crown className="h-4 w-4 text-primary" />}
                                        </p>
                                        <p className="text-xs text-muted-foreground">@{member.username}</p>
                                    </div>
                                </Link>
                                <span className="font-bold text-primary">{score.toLocaleString()}</span>
                            </div>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    )
}
