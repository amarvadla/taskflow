# Todo List Application Design Guidelines

## Design Approach
**System**: Linear-inspired productivity interface with Todoist's task clarity
**Rationale**: Utility-focused productivity tool requiring efficiency, learnability, and information density. Clean, distraction-free interface that prioritizes task completion.

## Typography System
- **Primary Font**: Inter (via Google Fonts CDN)
- **Headings**: 
  - App title: text-2xl font-semibold
  - Section headers: text-lg font-medium
  - Task titles: text-base font-medium
- **Body Text**: text-sm for task descriptions, metadata
- **Timestamps/Meta**: text-xs font-normal for dates and time indicators

## Layout & Spacing
**Spacing Scale**: Use Tailwind units of 2, 4, 6, and 8 consistently
- Component padding: p-4 or p-6
- Section gaps: gap-4 between task items
- Container margins: m-4 or m-6
- Button padding: px-4 py-2

**Layout Structure**:
- Single-column centered container (max-w-3xl mx-auto)
- Full-width on mobile, contained on desktop
- Minimal header with app title and primary "Add Task" button
- Main task list takes center stage
- No unnecessary sidebars or navigation

## Component Library

### Task Card
- Full-width cards with subtle borders
- Checkbox on left for completion status
- Task title prominently displayed
- Description text underneath (truncated with expand option)
- Deadline date/time displayed with icon (use Heroicons via CDN)
- Action buttons (edit, delete) appear on hover on desktop, always visible on mobile
- Visual treatment for overdue tasks (distinct border treatment)
- Completed tasks show strikethrough text

### Input/Form Components
- **Add/Edit Task Modal**: Centered overlay (max-w-lg)
  - Task title input (larger text input)
  - Description textarea (multi-line)
  - Date picker input (native HTML5 date input)
  - Time picker input (native HTML5 time input)
  - Action buttons (Cancel, Save) aligned right
- Form inputs: Full-width with consistent padding (p-3)
- Input labels: text-sm font-medium, positioned above inputs

### Header Section
- Sticky top positioning
- App title on left
- Primary "Add Task" button on right
- Subtle bottom border for separation
- Padding: px-6 py-4

### Empty State
- Centered vertically and horizontally
- Icon illustration from Heroicons
- Encouraging message: "No tasks yet. Add your first task to get started!"
- Primary CTA button

### Task Filters/Sorting
- Horizontal pill-style filter tabs above task list
- Options: "All", "Active", "Completed", "Overdue"
- Sort dropdown: "Due Date", "Created Date", "Alphabetical"

### Delete Confirmation
- Small modal overlay (max-w-sm)
- Warning message with task title
- Destructive action clearly labeled
- Cancel and Delete buttons

## Interaction Patterns
- Smooth transitions for task completion (300ms ease)
- Checkbox triggers immediate visual feedback
- Modal overlays with backdrop blur effect
- Inline editing when clicking task details
- Drag handle icon for future reordering capability (visual only initially)

## Accessibility
- Semantic HTML for all form elements
- Proper label associations
- Keyboard navigation support (Tab, Enter, Escape)
- Focus states on all interactive elements (ring-2 treatment)
- ARIA labels for icon-only buttons

## Icons
**Library**: Heroicons (via CDN)
- Calendar icon for deadline display
- Clock icon for time display
- Plus icon for add button
- Pencil icon for edit
- Trash icon for delete
- Check icon for completion
- Alert/Warning icon for overdue indicator

## Images
No images required for this application. Icon-based visual language is sufficient.

## Mobile Considerations
- Stack date/time inputs vertically on mobile
- Increase touch target sizes (min-h-12 for buttons)
- Slide-up bottom sheet for add/edit on mobile (alternative to modal)
- Swipe gestures for quick actions (complete, delete)