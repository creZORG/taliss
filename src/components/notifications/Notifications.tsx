import { Bell, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { mockNotifications } from '@/lib/mock-data';

export default function Notifications() {
  const validNotifications = mockNotifications.filter(n => n.user);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative rounded-full">
          <Bell className="h-5 w-5" />
          {validNotifications.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
            </span>
          )}
          <span className="sr-only">Open notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Notifications</h4>
            <p className="text-sm text-muted-foreground">
              You have {validNotifications.length} unread messages.
            </p>
          </div>
          <div className="grid gap-2">
            {validNotifications.map((notification) => (
              <div
                key={notification.id}
                className="grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0"
              >
                <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                <div className="grid gap-1">
                  <p className="text-sm font-medium flex items-center gap-2">
                     <Avatar className="h-6 w-6">
                        <AvatarImage src={notification.user.profilePicUrl} alt={notification.user.displayName} data-ai-hint="profile picture" />
                        <AvatarFallback>{notification.user.displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>{notification.user.displayName}</span> {notification.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {notification.createdAt}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
