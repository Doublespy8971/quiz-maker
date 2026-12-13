export const SORT_OPTIONS = [
    { id: 'newest', label: 'Newest', field: 'createdAt' },
    { id: 'topRated', label: 'Top-Rated', field: 'averageRating' },
    { id: 'mostAttempted', label: 'Most-Attempted', field: 'attemptCount' },
];

export const FILTER_TYPES = [
    { id: 'all', label: 'All' },
    { id: 'major', label: 'Major' },
    { id: 'courseCode', label: 'Course' },
    { id: 'tag', label: 'Tag' },
];

export const PRESET_MAJORS = [
    'Computer Science',
    'Software Engineering',
    'Electrical Engineering',
    'Mathematics',
    'Business',
];

export const PRESET_COURSES = [
    'CSC241',
    'MTH104',
    'CSC102',
    'EEE241',
    'CSC211',
];

export const PRESET_TAGS = [
    'computer science',
    'oop',
    'calculus',
    'discrete structures',
    'digital logic',
    'data structures',
];

export const FEED_PAGE_SIZE = 12;