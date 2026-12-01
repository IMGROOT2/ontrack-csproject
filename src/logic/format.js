// "Math Homework", or what they typed if no subject was found ("Clean my room")
export function taskTitle(task) {
  if (task.subject === 'Other') return task.text.charAt(0).toUpperCase() + task.text.slice(1)
  return `${task.subject} ${task.type}`
}
