const path = require('path');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');

const keyPath = path.join(__dirname, '..', 'serviceAccountKey.json');
const serviceAccount = require(keyPath);

initializeApp({
    credential: cert(serviceAccount),
});

const db = getFirestore();

const hoursAgo = (h) => Timestamp.fromDate(new Date(Date.now() - h * 3600 * 1000));
const daysAgo = (d) => hoursAgo(d * 24);

const SEED_USERS = [
    {
        uid: 'seed_user_ayesha',
        displayName: 'Dr. Ayesha Tariq',
        email: 'ayesha.tariq@example.edu',
        createdAt: daysAgo(30),
        quizzesCreatedCount: 2,
    },
    {
        uid: 'seed_user_kamran',
        displayName: 'Prof. Kamran Siddiqui',
        email: 'kamran.siddiqui@example.edu',
        createdAt: daysAgo(25),
        quizzesCreatedCount: 1,
    },
    {
        uid: 'seed_user_sana',
        displayName: 'Sana Mahmood',
        email: 'sana.mahmood@example.edu',
        createdAt: daysAgo(18),
        quizzesCreatedCount: 1,
    },
    {
        uid: 'seed_user_bilal',
        displayName: 'Bilal Ahmed',
        email: 'bilal.ahmed@example.edu',
        createdAt: daysAgo(15),
        quizzesCreatedCount: 1,
    },
];

const SEED_QUIZZES = [
    {
        id: 'seed_quiz_oop',
        title: 'Object Oriented Programming Fundamentals',
        description:
            'Core OOP concepts covering encapsulation, polymorphism, inheritance, constructors, and abstraction.',
        authorId: 'seed_user_ayesha',
        authorName: 'Dr. Ayesha Tariq',
        major: 'Computer Science',
        courseCode: 'CSC241',
        tags: ['computer science', 'oop', 'java', 'classes'],
        ratingSum: 19,
        ratingCount: 4,
        averageRating: 4.75,
        attemptCount: 28,
        isAiAssisted: false,
        createdAt: daysAgo(2),
        updatedAt: daysAgo(2),
        questions: [
            {
                id: 'oop_q1',
                prompt:
                    'Which OOP principle bundles data and methods together while restricting direct access to internal fields?',
                options: ['Encapsulation', 'Inheritance', 'Polymorphism', 'Overloading'],
                correctIndex: 0,
            },
            {
                id: 'oop_q2',
                prompt:
                    'What is runtime polymorphism typically achieved through in object-oriented languages?',
                options: [
                    'Method overriding',
                    'Static variables',
                    'Private constructors',
                    'Global functions',
                ],
                correctIndex: 0,
            },
            {
                id: 'oop_q3',
                prompt: 'What is the main role of a class constructor?',
                options: [
                    'Destroy unused objects in memory',
                    'Initialize a newly created object',
                    'Convert a subclass into a superclass',
                    'Prevent a class from being inherited',
                ],
                correctIndex: 1,
            },
            {
                id: 'oop_q4',
                prompt: 'Which relationship does inheritance directly represent?',
                options: ['Has-a', 'Uses-a', 'Is-a', 'Depends-on'],
                correctIndex: 2,
            },
            {
                id: 'oop_q5',
                prompt: 'Which statement about an abstract class is true?',
                options: [
                    'It cannot be instantiated directly',
                    'It cannot contain any implemented methods',
                    'It cannot have instance fields',
                    'It can only inherit from interfaces',
                ],
                correctIndex: 0,
            },
        ],
    },
    {
        id: 'seed_quiz_calculus',
        title: 'Calculus and Analytic Geometry Essentials',
        description:
            'Practice limits, differentiation rules, tangent slopes, and definite integrals.',
        authorId: 'seed_user_kamran',
        authorName: 'Prof. Kamran Siddiqui',
        major: 'Computer Science',
        courseCode: 'MTH104',
        tags: ['computer science', 'calculus', 'math', 'derivatives'],
        ratingSum: 21,
        ratingCount: 5,
        averageRating: 4.2,
        attemptCount: 45,
        isAiAssisted: false,
        createdAt: daysAgo(5),
        updatedAt: daysAgo(5),
        questions: [
            {
                id: 'calc_q1',
                prompt: 'What is the value of the limit of sin(x) / x as x approaches 0?',
                options: ['0', '1', 'Infinity', 'Undefined'],
                correctIndex: 1,
            },
            {
                id: 'calc_q2',
                prompt: 'What is the derivative of f(x) = x^3 - 4x + 7?',
                options: ['3x^2 - 4', '3x^2 + 4', 'x^2 - 4', '3x^3 - 4'],
                correctIndex: 0,
            },
            {
                id: 'calc_q3',
                prompt: 'Using the chain rule, what is d/dx [sin(3x)]?',
                options: ['cos(3x)', '-3cos(3x)', '3cos(3x)', '3sin(3x)'],
                correctIndex: 2,
            },
            {
                id: 'calc_q4',
                prompt: 'What is the slope of the tangent line to y = x^2 at x = 3?',
                options: ['3', '6', '9', '12'],
                correctIndex: 1,
            },
            {
                id: 'calc_q5',
                prompt: 'What is the definite integral of 3x^2 from x = 0 to x = 2?',
                options: ['4', '6', '8', '12'],
                correctIndex: 2,
            },
        ],
    },
    {
        id: 'seed_quiz_discrete',
        title: 'Discrete Structures: Logic, Sets & Graphs',
        description:
            'Test propositional logic, De Morgan laws, set cardinality, counting, and graph theory basics.',
        authorId: 'seed_user_sana',
        authorName: 'Sana Mahmood',
        major: 'Computer Science',
        courseCode: 'CSC102',
        tags: ['computer science', 'discrete structures', 'logic', 'sets'],
        ratingSum: 15,
        ratingCount: 3,
        averageRating: 5.0,
        attemptCount: 19,
        isAiAssisted: false,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
        questions: [
            {
                id: 'disc_q1',
                prompt: 'By De Morgan Law, NOT (P AND Q) is logically equivalent to:',
                options: [
                    '(NOT P) AND (NOT Q)',
                    '(NOT P) OR (NOT Q)',
                    'P OR (NOT Q)',
                    'P IMPLIES Q',
                ],
                correctIndex: 1,
            },
            {
                id: 'disc_q2',
                prompt: 'What is the contrapositive of the implication P -> Q?',
                options: ['Q -> P', 'NOT P -> NOT Q', 'NOT Q -> NOT P', 'P AND NOT Q'],
                correctIndex: 2,
            },
            {
                id: 'disc_q3',
                prompt: 'How many subsets are in the power set of a set with 4 elements?',
                options: ['8', '12', '16', '24'],
                correctIndex: 2,
            },
            {
                id: 'disc_q4',
                prompt:
                    'By the Pigeonhole Principle, in a group of 13 people, at least two must share:',
                options: [
                    'The same birth day of the month',
                    'The same birth month',
                    'The same birth year',
                    'The same first initial',
                ],
                correctIndex: 1,
            },
            {
                id: 'disc_q5',
                prompt:
                    'In any undirected graph, the sum of the degrees of all vertices equals:',
                options: [
                    'The number of vertices',
                    'The number of edges',
                    'Twice the number of edges',
                    'Half the number of edges',
                ],
                correctIndex: 2,
            },
        ],
    },
    {
        id: 'seed_quiz_dld',
        title: 'Fundamentals of Digital Logic Design',
        description:
            'Binary arithmetic, logic gates, 2s complement, combinational vs sequential circuits.',
        authorId: 'seed_user_bilal',
        authorName: 'Bilal Ahmed',
        major: 'Computer Science',
        courseCode: 'EEE241',
        tags: ['computer science', 'digital logic', 'boolean algebra', 'gates'],
        ratingSum: 15,
        ratingCount: 4,
        averageRating: 3.75,
        attemptCount: 36,
        isAiAssisted: false,
        createdAt: daysAgo(4),
        updatedAt: daysAgo(4),
        questions: [
            {
                id: 'dld_q1',
                prompt: 'Which pair of logic gates are both considered universal gates?',
                options: ['AND and OR', 'NAND and NOR', 'XOR and XNOR', 'AND and NOT'],
                correctIndex: 1,
            },
            {
                id: 'dld_q2',
                prompt: 'What is the decimal value of the unsigned binary number 10110?',
                options: ['20', '22', '24', '26'],
                correctIndex: 1,
            },
            {
                id: 'dld_q3',
                prompt: 'When does a 2-input XOR gate output 1?',
                options: [
                    'When both inputs are 1',
                    'When both inputs are 0',
                    'When the two inputs are different',
                    'Whenever at least one input is 1',
                ],
                correctIndex: 2,
            },
            {
                id: 'dld_q4',
                prompt: 'What is the 4-bit 2s complement of 0101?',
                options: ['1010', '1011', '1101', '0110'],
                correctIndex: 1,
            },
            {
                id: 'dld_q5',
                prompt:
                    'How do sequential circuits differ from combinational circuits?',
                options: [
                    'Sequential circuits do not use logic gates',
                    'Sequential circuits depend on current inputs and past states',
                    'Combinational circuits require a clock signal',
                    'Combinational circuits store data in flip-flops',
                ],
                correctIndex: 1,
            },
        ],
    },
    {
        id: 'seed_quiz_dsa',
        title: 'Data Structures: Stacks, Trees & Big-O',
        description:
            'Quick exam review on stacks, queues, binary search trees, graph traversals, and complexity.',
        authorId: 'seed_user_ayesha',
        authorName: 'Dr. Ayesha Tariq',
        major: 'Computer Science',
        courseCode: 'CSC211',
        tags: ['computer science', 'data structures', 'algorithms', 'big-o'],
        ratingSum: 9,
        ratingCount: 2,
        averageRating: 4.5,
        attemptCount: 12,
        isAiAssisted: false,
        createdAt: hoursAgo(3),
        updatedAt: hoursAgo(3),
        questions: [
            {
                id: 'dsa_q1',
                prompt: 'Which ordering rule does a Stack follow?',
                options: ['FIFO', 'LIFO', 'Priority order', 'Random access'],
                correctIndex: 1,
            },
            {
                id: 'dsa_q2',
                prompt:
                    'What is the worst-case time complexity of Binary Search on a sorted array of n elements?',
                options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
                correctIndex: 1,
            },
            {
                id: 'dsa_q3',
                prompt: 'Which data structure is used to implement Breadth-First Search (BFS)?',
                options: ['Stack', 'Queue', 'Binary Heap', 'Hash Set only'],
                correctIndex: 1,
            },
            {
                id: 'dsa_q4',
                prompt: 'What is the worst-case time complexity of Merge Sort?',
                options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
                correctIndex: 1,
            },
            {
                id: 'dsa_q5',
                prompt: 'An inorder traversal of a Binary Search Tree visits values in:',
                options: [
                    'Reverse insertion order',
                    'Level-by-level order',
                    'Sorted ascending order',
                    'Random order',
                ],
                correctIndex: 2,
            },
        ],
    },
];

async function runSeed() {
    const batch = db.batch();

    for (const user of SEED_USERS) {
        batch.set(db.collection('users').doc(user.uid), user);
    }

    for (const quiz of SEED_QUIZZES) {
        const { id, ...quizData } = quiz;
        batch.set(db.collection('quizzes').doc(id), {
            ...quizData,
            questionCount: quizData.questions.length,
        });
    }

    await batch.commit();
    console.log(
        `Seeded ${SEED_USERS.length} users and ${SEED_QUIZZES.length} CS quizzes successfully.`
    );
    process.exit(0);
}

runSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});