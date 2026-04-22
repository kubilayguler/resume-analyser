<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AssignmentNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        private readonly string $type,   // 'assessment' | 'interview'
        private readonly string $title,
        private readonly int    $resourceId,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $label = $this->type === 'assessment' ? 'Assessment' : 'Interview';
        $url   = $this->type === 'assessment'
            ? url("/assessments/{$this->resourceId}/take")
            : url("/interviews/{$this->resourceId}/take");

        return (new MailMessage)
            ->subject("You've been assigned to a {$label}: {$this->title}")
            ->greeting("Hello {$notifiable->username}!")
            ->line("An employer has assigned you to the following {$label}:")
            ->line("**{$this->title}**")
            ->action("Take {$label}", $url)
            ->line('Good luck!');
    }

    public function toArray(object $notifiable): array
    {
        $url  = $this->type === 'assessment'
            ? "/assessments/{$this->resourceId}/take"
            : "/interviews/{$this->resourceId}/take";

        $label = $this->type === 'assessment' ? 'Assessment' : 'Interview';

        return [
            'type'    => $this->type,
            'title'   => $this->title,
            'url'     => $url,
            'message' => "You have been assigned to the {$label}: {$this->title}",
        ];
    }
}
