import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { PageShell } from '@/components/page/PageShell';
import { PageHeader } from '@/components/page/PageHeader';
import { EmptyState } from '@/components/page/EmptyState';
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
            <PageShell className="max-w-2xl mx-auto">
                <div className="flex items-center justify-between">
                    <PageHeader
                        title="Notifications"
                        icon={<Bell className="h-6 w-6" />}
                    />
                    {notifications.some(n => !n.read_at) && (
                        <Button variant="outline" size="sm" onClick={() => router.post('/notifications/read-all')}>
                            <CheckCheck className="h-4 w-4 mr-1" /> Mark all read
                        </Button>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <EmptyState
                        icon={<Bell className="h-12 w-12" />}
                        title="No notifications"
                    />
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
                                        {!n.read_at && <Badge variant="info" className="text-xs shrink-0">New</Badge>}
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </PageShell>
        </AppLayout>
    );
}
