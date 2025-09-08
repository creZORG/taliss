
'use client';

import type { UserProfile } from "@/lib/user-service";
import type { TribeMember } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Crown, Swords } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

interface TribeLeaderboardProps {
    members: (TribeMember & UserProfile)[];
    chief?: UserProfile | null;
}

export default function TribeLeaderboard({ members, chief }: TribeLeaderboardProps) {

    // Sort members by engagement score
    const sortedMembers = useMemo(() => {
        return [...members].sort((a, b) => {
            const scoreA = (a.stats?.postCount || 0) * 5 + (a.stats?.likeCount || 0);
            const scoreB = (b.stats?.postCount || 0) * 5 + (b.stats?.likeCount || 0);
            return scoreB - scoreA;
        });
    }, [members]);


    const getEngagementScore = (member: TribeMember) => {
        return (member.stats?.postCount || 0) * 5 + (member.stats?.likeCount || 0);
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Tribe Leaderboard</CardTitle>
                <CardDescription>Ranking based on tribe engagement (posts and likes).</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {sortedMembers.slice(0, 10).map((member, index) => {
                        const isChief = member.uid === chief?.uid;
                        const rank = index + 1;
                        const score = getEngagementScore(member);
                        const isWarrior = rank <= 3;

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
                                            {isWarrior && !isChief && <Swords className="h-4 w-4 text-destructive" />}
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
