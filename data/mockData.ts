export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    role: 'doctor' | 'patient';
    avatar?: string;
    specialty?: string; // doctor
    condition?: string; // patient
    doctorId?: string; // patient
    joinedDate: string;
}

export interface ExerciseAssignment {
    id: string;
    patientId: string;
    doctorId: string;
    exerciseId: string;
    targetReps: number;
    targetSets: number;
    frequency: string; // 'daily', '3x/week', etc.
    notes: string;
    assignedDate: string;
    status: 'active' | 'completed' | 'paused';
}

export interface ExerciseSession {
    id: string;
    assignmentId: string;
    patientId: string;
    exerciseId: string;
    date: string;
    duration: number; // seconds
    repsCompleted: number;
    targetReps: number;
    setsCompleted: number;
    targetSets: number;
    formScore: number; // 0-100
    repDetails: RepDetail[];
    reviewed: boolean;
}

export interface RepDetail {
    repNumber: number;
    duration: number; // seconds
    formScore: number;
    minAngle: number;
    maxAngle: number;
}

export interface Feedback {
    id: string;
    sessionId: string;
    doctorId: string;
    patientId: string;
    date: string;
    formRating: number; // 1-5
    comment: string;
    nextExerciseNotes?: string;
}

// ── Mock Users ──────────────────────────────────────────

export const MOCK_USERS: User[] = [
    {
        id: 'doc-1',
        name: 'Dr. Sarah Chen',
        email: 'sarah@rehab.ai',
        password: 'doctor123',
        role: 'doctor',
        specialty: 'Sports Rehabilitation',
        joinedDate: '2025-06-15',
    },
    {
        id: 'doc-2',
        name: 'Dr. James Wilson',
        email: 'james@rehab.ai',
        password: 'doctor123',
        role: 'doctor',
        specialty: 'Orthopedic Physiotherapy',
        joinedDate: '2025-08-20',
    },
    {
        id: 'pat-1',
        name: 'Alex Rivera',
        email: 'alex@patient.com',
        password: 'patient123',
        role: 'patient',
        condition: 'ACL Recovery',
        doctorId: 'doc-1',
        joinedDate: '2025-11-01',
    },
    {
        id: 'pat-2',
        name: 'Maya Patel',
        email: 'maya@patient.com',
        password: 'patient123',
        role: 'patient',
        condition: 'Shoulder Impingement',
        doctorId: 'doc-1',
        joinedDate: '2025-12-10',
    },
    {
        id: 'pat-3',
        name: 'Tom Nguyen',
        email: 'tom@patient.com',
        password: 'patient123',
        role: 'patient',
        condition: 'Lower Back Pain',
        doctorId: 'doc-1',
        joinedDate: '2026-01-05',
    },
    {
        id: 'pat-4',
        name: 'Emily Davis',
        email: 'emily@patient.com',
        password: 'patient123',
        role: 'patient',
        condition: 'Knee Replacement Recovery',
        doctorId: 'doc-2',
        joinedDate: '2026-01-20',
    },
];

// ── Mock Assignments ────────────────────────────────────

export const MOCK_ASSIGNMENTS: ExerciseAssignment[] = [
    {
        id: 'asgn-1',
        patientId: 'pat-1',
        doctorId: 'doc-1',
        exerciseId: 'squats',
        targetReps: 12,
        targetSets: 3,
        frequency: 'Daily',
        notes: 'Focus on keeping knees behind toes. Start with bodyweight only.',
        assignedDate: '2026-02-01',
        status: 'active',
    },
    {
        id: 'asgn-2',
        patientId: 'pat-1',
        doctorId: 'doc-1',
        exerciseId: 'lunges',
        targetReps: 10,
        targetSets: 2,
        frequency: 'Daily',
        notes: 'Alternate legs. Hold for 2 seconds at the bottom.',
        assignedDate: '2026-02-01',
        status: 'active',
    },
    {
        id: 'asgn-3',
        patientId: 'pat-2',
        doctorId: 'doc-1',
        exerciseId: 'shoulder-press',
        targetReps: 10,
        targetSets: 3,
        frequency: '3x per week',
        notes: 'Use light weights or no weight. Focus on full range of motion.',
        assignedDate: '2026-02-03',
        status: 'active',
    },
    {
        id: 'asgn-4',
        patientId: 'pat-2',
        doctorId: 'doc-1',
        exerciseId: 'bicep-curls',
        targetReps: 15,
        targetSets: 2,
        frequency: 'Daily',
        notes: 'Slow and controlled movements. 3 second negative.',
        assignedDate: '2026-02-05',
        status: 'active',
    },
    {
        id: 'asgn-5',
        patientId: 'pat-3',
        doctorId: 'doc-1',
        exerciseId: 'squats',
        targetReps: 8,
        targetSets: 2,
        frequency: '3x per week',
        notes: 'Partial range of motion. Stop if any sharp pain.',
        assignedDate: '2026-02-07',
        status: 'active',
    },
    {
        id: 'asgn-6',
        patientId: 'pat-4',
        doctorId: 'doc-2',
        exerciseId: 'squats',
        targetReps: 10,
        targetSets: 2,
        frequency: 'Daily',
        notes: 'Use wall support if needed. Go slowly.',
        assignedDate: '2026-02-08',
        status: 'active',
    },
    {
        id: 'asgn-7',
        patientId: 'pat-4',
        doctorId: 'doc-2',
        exerciseId: 'lunges',
        targetReps: 8,
        targetSets: 2,
        frequency: '3x per week',
        notes: 'Front lunges only. Small steps initially.',
        assignedDate: '2026-02-10',
        status: 'active',
    },
];

// ── Helper to generate rep details ──────────────────────

function generateRepDetails(count: number, baseFormScore: number): RepDetail[] {
    return Array.from({ length: count }, (_, i) => ({
        repNumber: i + 1,
        duration: 2 + Math.random() * 3,
        formScore: Math.max(50, Math.min(100, baseFormScore + (Math.random() - 0.5) * 20)),
        minAngle: 80 + Math.random() * 20,
        maxAngle: 160 + Math.random() * 15,
    }));
}

// ── Mock Sessions ───────────────────────────────────────

export const MOCK_SESSIONS: ExerciseSession[] = [
    {
        id: 'sess-1',
        assignmentId: 'asgn-1',
        patientId: 'pat-1',
        exerciseId: 'squats',
        date: '2026-02-10',
        duration: 180,
        repsCompleted: 12,
        targetReps: 12,
        setsCompleted: 3,
        targetSets: 3,
        formScore: 85,
        repDetails: generateRepDetails(12, 85),
        reviewed: true,
    },
    {
        id: 'sess-2',
        assignmentId: 'asgn-1',
        patientId: 'pat-1',
        exerciseId: 'squats',
        date: '2026-02-11',
        duration: 165,
        repsCompleted: 12,
        targetReps: 12,
        setsCompleted: 3,
        targetSets: 3,
        formScore: 88,
        repDetails: generateRepDetails(12, 88),
        reviewed: true,
    },
    {
        id: 'sess-3',
        assignmentId: 'asgn-2',
        patientId: 'pat-1',
        exerciseId: 'lunges',
        date: '2026-02-11',
        duration: 120,
        repsCompleted: 8,
        targetReps: 10,
        setsCompleted: 2,
        targetSets: 2,
        formScore: 72,
        repDetails: generateRepDetails(8, 72),
        reviewed: false,
    },
    {
        id: 'sess-4',
        assignmentId: 'asgn-3',
        patientId: 'pat-2',
        exerciseId: 'shoulder-press',
        date: '2026-02-12',
        duration: 200,
        repsCompleted: 10,
        targetReps: 10,
        setsCompleted: 3,
        targetSets: 3,
        formScore: 91,
        repDetails: generateRepDetails(10, 91),
        reviewed: false,
    },
    {
        id: 'sess-5',
        assignmentId: 'asgn-1',
        patientId: 'pat-1',
        exerciseId: 'squats',
        date: '2026-02-12',
        duration: 170,
        repsCompleted: 12,
        targetReps: 12,
        setsCompleted: 3,
        targetSets: 3,
        formScore: 92,
        repDetails: generateRepDetails(12, 92),
        reviewed: false,
    },
    {
        id: 'sess-6',
        assignmentId: 'asgn-4',
        patientId: 'pat-2',
        exerciseId: 'bicep-curls',
        date: '2026-02-13',
        duration: 90,
        repsCompleted: 15,
        targetReps: 15,
        setsCompleted: 2,
        targetSets: 2,
        formScore: 78,
        repDetails: generateRepDetails(15, 78),
        reviewed: false,
    },
];

// ── Mock Feedback ───────────────────────────────────────

export const MOCK_FEEDBACK: Feedback[] = [
    {
        id: 'fb-1',
        sessionId: 'sess-1',
        doctorId: 'doc-1',
        patientId: 'pat-1',
        date: '2026-02-10',
        formRating: 4,
        comment:
            'Great progress, Alex! Your squat depth has improved significantly. Keep focusing on keeping your chest upright during the descent. Try to maintain a slower tempo on the way down.',
        nextExerciseNotes: 'Ready to increase to 15 reps per set.',
    },
    {
        id: 'fb-2',
        sessionId: 'sess-2',
        doctorId: 'doc-1',
        patientId: 'pat-1',
        date: '2026-02-11',
        formRating: 5,
        comment:
            'Excellent form today! The knee alignment has been consistently good across all sets. Your recovery is tracking ahead of schedule.',
    },
];
