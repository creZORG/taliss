
'use client';

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function AdCard() {
    return (
        <Card className="bg-gradient-to-br from-primary/10 to-card border-primary/20 shadow-lg overflow-hidden">
            <div className="relative h-40 w-full">
                <Image
                    src="https://picsum.photos/600/400"
                    alt="Sponsored content"
                    fill
                    className="object-cover"
                    data-ai-hint="abstract background"
                />
                 <div className="absolute inset-0 bg-black/30" />
            </div>
            <CardContent className="p-4 relative">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-primary mb-2">
                           <Megaphone className="h-4 w-4" />
                           <span>Sponsored</span>
                        </div>
                        <h3 className="font-bold text-lg text-foreground">Promote Your Content on Mnyama</h3>
                        <p className="text-sm text-muted-foreground mt-1">Reach a wider audience by creating beautiful, non-intrusive ads. Get started in minutes.</p>
                    </div>
                </div>
                 <div className="mt-4 flex justify-end">
                    <Button asChild>
                        <Link href="/ad-portal">
                            Learn More <ArrowRight className="ml-2" />
                        </Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
