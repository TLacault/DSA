// One cached fetch of /api/course shared by every page; refreshCourse() after recording an attempt.
export const useCourse = () => useFetch('/api/course', { key: 'course' })
export const refreshCourse = () => refreshNuxtData('course')
