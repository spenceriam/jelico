import type { TodoItem } from '../../stores/todos'
import { CardShell } from './CardShell'

export interface TaskPlanCardProps {
  title?: string
  todos: TodoItem[]
  defaultOpen?: boolean
}

const STATUS_META: Record<TodoItem['status'], { icon: string; className: string; label: string }> = {
  pending: { icon: '\u25cb', className: 'tc-todo-pending', label: 'To do' },
  in_progress: { icon: '\u25c9', className: 'tc-todo-active', label: 'In progress' },
  done: { icon: '\u2713', className: 'tc-todo-done', label: 'Done' },
  failed: { icon: '\u2717', className: 'tc-todo-failed', label: 'Failed' },
  cancelled: { icon: '\u2014', className: 'tc-todo-cancelled', label: 'Cancelled' },
  blocked: { icon: '\u26a0', className: 'tc-todo-blocked', label: 'Blocked' },
}

/**
 * The plan as a living card: same object from planning through execution.
 * Fed by the todo store (todo_write / todo_check updates stream in live).
 */
export function TaskPlanCard({ title = 'Plan', todos, defaultOpen = true }: TaskPlanCardProps) {
  const done = todos.filter((t) => t.status === 'done').length
  const failed = todos.filter((t) => t.status === 'failed').length
  const total = todos.length
  const current = todos.find((t) => t.status === 'in_progress')

  return (
    <CardShell
      icon={<span aria-hidden="true">&#9638;</span>}
      title={title}
      badge={
        <span>
          {done}/{total} done
          {failed > 0 && <span style={{ color: 'var(--error)' }}> &middot; {failed} failed</span>}
        </span>
      }
      collapsible
      defaultOpen={defaultOpen}
      footer={
        <>
          <span className="tc-progress" aria-hidden="true">
            <i style={{ width: `${total ? Math.round((done / total) * 100) : 0}%` }} />
          </span>
          <span>{current ? current.text : done === total ? 'All tasks complete' : 'Waiting'}</span>
        </>
      }
    >
      <ol className="tc-todos">
        {todos.map((todo) => {
          const meta = STATUS_META[todo.status]
          return (
            <li key={todo.id} className={`tc-todo ${todo.status === 'in_progress' ? 'tc-todo-current' : ''}`}>
              <span className={`tc-todo-icon ${meta.className}`} aria-label={meta.label}>{meta.icon}</span>
              <span className={`tc-todo-text ${todo.status === 'cancelled' ? 'tc-todo-struck' : ''}`}>{todo.text}</span>
              {todo.owner && <span className="tc-todo-owner">{todo.owner}</span>}
              {todo.blockedReason && <span className="tc-todo-reason">{todo.blockedReason}</span>}
            </li>
          )
        })}
      </ol>
    </CardShell>
  )
}
