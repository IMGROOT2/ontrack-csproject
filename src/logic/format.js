// Task title: "Math Homework", or what they typed when no subject was found
export function taskTitle(task) {
  if (task.subject === 'Other') return task.text.charAt(0).toUpperCase() + task.text.slice(1)
  return `${task.subject} ${task.type}`
}
