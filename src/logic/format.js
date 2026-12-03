// Task title: "Math Homework", or the typed text if there's no subject
export function taskTitle(task) {
  if (task.subject === 'Other') return task.text.charAt(0).toUpperCase() + task.text.slice(1)
  return `${task.subject} ${task.type}`
}
