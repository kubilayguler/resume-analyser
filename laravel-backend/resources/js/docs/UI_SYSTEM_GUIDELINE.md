# Frontend UI System Guideline

## Core Philosophy

This UI system provides a consistent layout and standard view layers. Its fundamental goal is to present standard structures (like empty states, page headers) directly and effectively across all views (both Employer and Candidate).

## Components

### `<PageShell>`

The outermost container wrapper for all pages. Handles spacing and max-width layout automatically. Instead of using `<div className="space-y-6">` inside `<AppLayout>`, use `<PageShell>`.

**Usage:**
```tsx
import { PageShell } from '@/components/page/PageShell';

<AppLayout>
  <PageShell className="max-w-3xl mx-auto">
      {/* Content */}
  </PageShell>
</AppLayout>
```

### `<PageHeader>`

Uniformly displays the page Title, Description, and Icon.

**Usage:**
```tsx
import { PageHeader } from '@/components/page/PageHeader';
import { Briefcase } from 'lucide-react';

<PageHeader
    title="My Applications & Assessments"
    description="Track your job applications, assessments, and interviews."
    icon={Briefcase}
/>
```

### `<EmptyState>`

Used whenever a record list is empty. Instead of creating a custom div with an icon, utilize `EmptyState`.

**Usage:**
```tsx
import { EmptyState } from '@/components/page/EmptyState';
import { FileText } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

<EmptyState
    icon={FileText}
    title="No CVs uploaded yet"
    description="Upload your first CV using the panel on the left"
    action={
        <Button asChild>
            <Link href="/jobs">Browse Jobs</Link>
        </Button>
    }
/>
```

### `<StatusBadge>`

Creates a standard Badge customized to particular domain-level statuses (applied, reviewing, rejected, etc.). Ensure mappings exist in `StatusBadge.tsx` for new statuses.

**Usage:**
```tsx
import { StatusBadge } from '@/components/page/StatusBadge';

<StatusBadge status="reviewing" />
```

## Migration Process

When converting older pages to the new UI standard:
1. Replace main `<div className="space-y-6">` with `<PageShell>`
2. Extract H1 arrays and descriptions and insert into `<PageHeader>`
3. Find missing data conditions (`length === 0`) and swap them out directly for `<EmptyState>`
4. Apply `<StatusBadge>` logically whenever there is an inline `span` that handles state coloring.