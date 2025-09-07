
'use client';

import { Bell, CheckCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser } from '@/hooks/use-user';
import { useState, useEffect, useActionState } from 'react';
import type { Notification, NotificationType } from '@/lib/types';
import { getNotifications, markNotificationsAsRead } from '@/lib/notification-service';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '../ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { handleApproveFollowRequest, handleDeclineFollowRequest } from '@/app/actions';


function FollowRequestActionButtons({ notification, onAction }: { notification: Notification; onAction: () => void }) {
    const { toast } = useToast();
    const [approveState, approveAction] = useActionState(handleApproveFollowRequest, { error: null });
    const [declineState, declineAction] = useActionState(handleDeclineFollowRequest, { error: null });

     useEffect(() => {
        if(approveState.error) {
            toast({ title: "Error", description: approveState.error, variant: 'destructive' });
        } else if (approveState.error === null && !approveState.error) { // Check if action was successful
             onAction();
        }
    }, [approveState, toast, onAction]);

     useEffect(() => {
        if(declineState.error) {
            toast({ title: "Error", description: declineState.error, variant: 'destructive' });
        } else if (declineState.error === null && !declineState.error) {
            onAction();
        }
    }, [declineState, toast, onAction]);

    return (
        <div className="flex gap-2 mt-2">
            <form action={approveAction}>
                 <input type="hidden" name="requesterId" value={notification.actor.uid} />
                 <input type="hidden" name="targetUserId" value={notification.recipientUid} />
                 <Button size="sm" type="submit">Approve</Button>
            </form>
             <form action={declineAction}>
                <input type="hidden" name="requesterId" value={notification.actor.uid} />
                <input type="hidden" name="targetUserId" value={notification.recipientUid} />
                <Button size="sm" variant="outline" type="submit">Decline</Button>
            </form>
        </div>
    );
}

export default function Notifications() {
  const { user } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const generalNotifications = notifications.filter(n => n.type !== 'follow_request');
  const followRequests = notifications.filter(n => n.type === 'follow_request');

  useEffect(() => {
    if (user) {
      // This listener provides real-time updates
      const unsubscribe = getNotifications(user.uid, (newNotifications) => {
        setNotifications(newNotifications);
        setUnreadCount(newNotifications.filter(n => !n.read).length);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleMarkAllRead = async () => {
    if (!user) return;
    try {
      await markNotificationsAsRead(user.uid, generalNotifications.map(n => n.id));
      toast({
        title: 'Notifications Cleared',
        description: 'All notifications have been marked as read.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Could not mark notifications as read.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative rounded-full">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
            </span>
          )}
          <span className="sr-only">Open notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="general">
                    Notifications
                    {generalNotifications.filter(n=>!n.read).length > 0 && <span className="ml-2 inline-flex items-center justify-center rounded-full bg-primary px-2 text-xs font-semibold text-primary-foreground">{generalNotifications.filter(n=>!n.read).length}</span>}
                </TabsTrigger>
                <TabsTrigger value="requests" disabled={followRequests.length === 0}>
                    Requests
                    {followRequests.length > 0 && <span className="ml-2 inline-flex items-center justify-center rounded-full bg-primary px-2 text-xs font-semibold text-primary-foreground">{followRequests.length}</span>}
                </TabsTrigger>
            </TabsList>
             <TabsContent value="general">
                <div className="flex items-center justify-between p-4 border-b">
                    <h4 className="font-medium leading-none">Notifications</h4>
                    {generalNotifications.length > 0 && (
                        <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="text-xs">
                            <CheckCheck className="mr-2 h-4 w-4"/> Mark all as read
                        </Button>
                    )}
                </div>
                <div className="grid max-h-96 overflow-y-auto">
                {generalNotifications.length > 0 ? (
                    generalNotifications.map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} onLinkClick={() => setIsOpen(false)}/>
                    ))
                ) : (
                    <p className="p-4 text-sm text-center text-muted-foreground">You have no notifications yet.</p>
                )}
                </div>
            </TabsContent>
            <TabsContent value="requests">
                <div className="flex items-center justify-between p-4 border-b">
                    <h4 className="font-medium leading-none">Follow Requests</h4>
                </div>
                <div className="grid max-h-96 overflow-y-auto">
                    {followRequests.length > 0 ? (
                        followRequests.map((notification) => (
                            <NotificationItem key={notification.id} notification={notification} onLinkClick={() => setIsOpen(false)}/>
                        ))
                    ) : (
                        <p className="p-4 text-sm text-center text-muted-foreground">No new follow requests.</p>
                    )}
                </div>
            </TabsContent>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}


function NotificationItem({ notification, onLinkClick }: { notification: Notification; onLinkClick: () => void; }) {
   const createdAtDate = notification.createdAt && 'seconds' in notification.createdAt 
    ? new Date(notification.createdAt.seconds * 1000) 
    : new Date();
  const timeAgo = formatDistanceToNow(createdAtDate, { addSuffix: true });

  const Wrapper = ({ children }: { children: React.ReactNode }) => {
    if (notification.type === 'follow_request') {
        return <div>{children}</div>
    }
    return <Link href={notification.entityUrl || '#'} onClick={onLinkClick}>{children}</Link>
  }


  return (
     <Wrapper>
        <div className="flex items-start gap-3 p-4 hover:bg-secondary transition-colors relative">
            {!notification.read && (
                <span className="absolute left-1.5 top-1/2 -translate-y-1/2 flex h-2 w-2 rounded-full bg-primary" />
            )}
            <Avatar className="h-8 w-8">
                <AvatarImage src={notification.actor.photoURL} alt={notification.actor.displayName} data-ai-hint="profile picture" />
                <AvatarFallback>{notification.actor.displayName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="grid gap-1 text-sm flex-1">
                <p>
                    <span className="font-semibold">{notification.actor.displayName}</span> {notification.message}
                </p>
                <p className="text-xs text-muted-foreground">
                    {timeAgo}
                </p>
                 {notification.type === 'follow_request' && (
                    <FollowRequestActionButtons notification={notification} onAction={onLinkClick} />
                )}
            </div>
        </div>
     </Wrapper>
  )
}
