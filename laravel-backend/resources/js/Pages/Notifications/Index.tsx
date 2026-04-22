import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { PageProps } from '@/types';
import { Bell, ClipboardList, Video, CheckCheck } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface NotificationItem {
    id: string;
    data: { type: string; title: string; url: string; message: string };
    read_at: string | null;
    created_at: string;
}

interface NotificationsIndexProps extends PageProps {
    notifications: NotificationItem[];
}

export default function NotificationsIndex({ notifications }: NotificationsIndexProps) {
    return (
        <AppLayout>
            <Head title="Notifications" />
            <div className="max-w-2xl mx-auto space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        <Bell className="h-6 w-6" /> Notifications
                    </h1>
                    {notifications.some(n => !n.read_at) && (
                        <Button variant="outline" size="sm" onClick={() => router.post('/notifications/read-all')}>
                            <CheckCheck className="h-4 w-4 mr-1" /> Mark all read
                        </Button>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center py-20 text-muted-foreground">
                        <Bell className="h-12 w-12 mb-4 opacity-20" />
                        <p className="font-medium">No notifications</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {notifications.map((n) => (
                            <Link key={n.id} href={n.data.url}>
                                <Card className={`hover:shadow-md transition-all cursor-pointer ${!n.read_at ? 'border-primary/50 bg-primary/5' : ''}`}>
                                    <CardContent className="p-4 flex items-start gap-3">
                                        <div className="mt-0.5">
                                            {n.data.type === 'assessment'
                                                ? <ClipboardList className="h-5 w-5 text-blue-500" />
                                                : <Video className="h-5 w-5 text-purple-500" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm ${!n.read_at ? 'font-semibold text-foreground' : 'font-medium text-foreground'}`}>
                                                {n.data.message}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-0.5">{formatDate(n.created_at)}</p>
                                        </div>
                                        {!n.read_at && <Badge variant="info" className="text-xs flex-shrink-0">New</Badge>}
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
