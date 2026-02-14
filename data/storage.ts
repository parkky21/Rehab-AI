import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    ExerciseAssignment,
    ExerciseSession,
    Feedback,
    MOCK_ASSIGNMENTS,
    MOCK_FEEDBACK,
    MOCK_SESSIONS,
    MOCK_USERS,
    User
} from './mockData';

const KEYS = {
    USERS: 'rehab_users',
    ASSIGNMENTS: 'rehab_assignments',
    SESSIONS: 'rehab_sessions',
    FEEDBACK: 'rehab_feedback',
    INITIALIZED: 'rehab_initialized',
    CURRENT_USER: 'rehab_current_user',
};

// ── Initialization ──────────────────────────────────────

export async function initializeStorage(): Promise<void> {
    const initialized = await AsyncStorage.getItem(KEYS.INITIALIZED);
    if (initialized) return;

    await AsyncStorage.multiSet([
        [KEYS.USERS, JSON.stringify(MOCK_USERS)],
        [KEYS.ASSIGNMENTS, JSON.stringify(MOCK_ASSIGNMENTS)],
        [KEYS.SESSIONS, JSON.stringify(MOCK_SESSIONS)],
        [KEYS.FEEDBACK, JSON.stringify(MOCK_FEEDBACK)],
        [KEYS.INITIALIZED, 'true'],
    ]);
}

async function getItems<T>(key: string): Promise<T[]> {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

async function setItems<T>(key: string, items: T[]): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(items));
}

// ── Auth ─────────────────────────────────────────────────

export async function loginUser(
    email: string,
    password: string
): Promise<User | null> {
    const users = await getItems<User>(KEYS.USERS);
    const user = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (user) {
        await AsyncStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    }
    return user || null;
}

export async function signupUser(userData: Omit<User, 'id' | 'joinedDate'>): Promise<User> {
    const users = await getItems<User>(KEYS.USERS);
    const newUser: User = {
        ...userData,
        id: `${userData.role === 'doctor' ? 'doc' : 'pat'}-${Date.now()}`,
        joinedDate: new Date().toISOString().split('T')[0],
    };
    users.push(newUser);
    await setItems(KEYS.USERS, users);
    await AsyncStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(newUser));
    return newUser;
}

export async function getCurrentUser(): Promise<User | null> {
    const data = await AsyncStorage.getItem(KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
}

export async function logoutUser(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.CURRENT_USER);
}

// ── Users ────────────────────────────────────────────────

export async function getPatientsByDoctor(doctorId: string): Promise<User[]> {
    const users = await getItems<User>(KEYS.USERS);
    return users.filter((u) => u.role === 'patient' && u.doctorId === doctorId);
}

export async function getUserById(userId: string): Promise<User | null> {
    const users = await getItems<User>(KEYS.USERS);
    return users.find((u) => u.id === userId) || null;
}

export async function getDoctors(): Promise<User[]> {
    const users = await getItems<User>(KEYS.USERS);
    return users.filter((u) => u.role === 'doctor');
}

// ── Assignments ──────────────────────────────────────────

export async function getAssignmentsByPatient(
    patientId: string
): Promise<ExerciseAssignment[]> {
    const assignments = await getItems<ExerciseAssignment>(KEYS.ASSIGNMENTS);
    return assignments.filter((a) => a.patientId === patientId);
}

export async function getAssignmentsByDoctor(
    doctorId: string
): Promise<ExerciseAssignment[]> {
    const assignments = await getItems<ExerciseAssignment>(KEYS.ASSIGNMENTS);
    return assignments.filter((a) => a.doctorId === doctorId);
}

export async function createAssignment(
    assignment: Omit<ExerciseAssignment, 'id'>
): Promise<ExerciseAssignment> {
    const assignments = await getItems<ExerciseAssignment>(KEYS.ASSIGNMENTS);
    const newAssignment: ExerciseAssignment = {
        ...assignment,
        id: `asgn-${Date.now()}`,
    };
    assignments.push(newAssignment);
    await setItems(KEYS.ASSIGNMENTS, assignments);
    return newAssignment;
}

// ── Sessions ─────────────────────────────────────────────

export async function getSessionsByPatient(
    patientId: string
): Promise<ExerciseSession[]> {
    const sessions = await getItems<ExerciseSession>(KEYS.SESSIONS);
    return sessions.filter((s) => s.patientId === patientId);
}

export async function getSessionsByAssignment(
    assignmentId: string
): Promise<ExerciseSession[]> {
    const sessions = await getItems<ExerciseSession>(KEYS.SESSIONS);
    return sessions.filter((s) => s.assignmentId === assignmentId);
}

export async function getSessionById(
    sessionId: string
): Promise<ExerciseSession | null> {
    const sessions = await getItems<ExerciseSession>(KEYS.SESSIONS);
    return sessions.find((s) => s.id === sessionId) || null;
}

export async function getUnreviewedSessionsByDoctor(
    doctorId: string
): Promise<ExerciseSession[]> {
    const sessions = await getItems<ExerciseSession>(KEYS.SESSIONS);
    const assignments = await getItems<ExerciseAssignment>(KEYS.ASSIGNMENTS);
    const doctorAssignmentIds = assignments
        .filter((a) => a.doctorId === doctorId)
        .map((a) => a.id);
    return sessions.filter(
        (s) => doctorAssignmentIds.includes(s.assignmentId) && !s.reviewed
    );
}

export async function createSession(
    session: Omit<ExerciseSession, 'id'>
): Promise<ExerciseSession> {
    const sessions = await getItems<ExerciseSession>(KEYS.SESSIONS);
    const newSession: ExerciseSession = {
        ...session,
        id: `sess-${Date.now()}`,
    };
    sessions.push(newSession);
    await setItems(KEYS.SESSIONS, sessions);
    return newSession;
}

export async function markSessionReviewed(sessionId: string): Promise<void> {
    const sessions = await getItems<ExerciseSession>(KEYS.SESSIONS);
    const idx = sessions.findIndex((s) => s.id === sessionId);
    if (idx !== -1) {
        sessions[idx].reviewed = true;
        await setItems(KEYS.SESSIONS, sessions);
    }
}

// ── Feedback ─────────────────────────────────────────────

export async function getFeedbackByPatient(
    patientId: string
): Promise<Feedback[]> {
    const feedback = await getItems<Feedback>(KEYS.FEEDBACK);
    return feedback.filter((f) => f.patientId === patientId);
}

export async function getFeedbackBySession(
    sessionId: string
): Promise<Feedback | null> {
    const feedback = await getItems<Feedback>(KEYS.FEEDBACK);
    return feedback.find((f) => f.sessionId === sessionId) || null;
}

export async function createFeedback(
    feedback: Omit<Feedback, 'id'>
): Promise<Feedback> {
    const feedbacks = await getItems<Feedback>(KEYS.FEEDBACK);
    const newFeedback: Feedback = {
        ...feedback,
        id: `fb-${Date.now()}`,
    };
    feedbacks.push(newFeedback);
    await setItems(KEYS.FEEDBACK, feedbacks);
    // Mark the session as reviewed
    await markSessionReviewed(feedback.sessionId);
    return newFeedback;
}

// ── Stats ────────────────────────────────────────────────

export async function getPatientStats(patientId: string) {
    const sessions = await getSessionsByPatient(patientId);
    const assignments = await getAssignmentsByPatient(patientId);
    const feedback = await getFeedbackByPatient(patientId);

    const totalSessions = sessions.length;
    const avgFormScore =
        totalSessions > 0
            ? Math.round(
                sessions.reduce((sum, s) => sum + s.formScore, 0) / totalSessions
            )
            : 0;

    const totalReps = sessions.reduce((sum, s) => sum + s.repsCompleted, 0);

    // Calculate streak (consecutive days with sessions)
    const sortedDates = [...new Set(sessions.map((s) => s.date))].sort().reverse();
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < sortedDates.length; i++) {
        const expectedDate = new Date(today);
        expectedDate.setDate(today.getDate() - i);
        const expected = expectedDate.toISOString().split('T')[0];
        if (sortedDates[i] === expected) {
            streak++;
        } else {
            break;
        }
    }

    return {
        totalSessions,
        avgFormScore,
        totalReps,
        streak,
        activeAssignments: assignments.filter((a) => a.status === 'active').length,
        feedbackCount: feedback.length,
    };
}

export async function getDoctorStats(doctorId: string) {
    const patients = await getPatientsByDoctor(doctorId);
    const assignments = await getAssignmentsByDoctor(doctorId);
    const unreviewedSessions = await getUnreviewedSessionsByDoctor(doctorId);

    return {
        totalPatients: patients.length,
        activeAssignments: assignments.filter((a) => a.status === 'active').length,
        pendingReviews: unreviewedSessions.length,
        patients,
    };
}

// ── Reset ────────────────────────────────────────────────

export async function resetStorage(): Promise<void> {
    await AsyncStorage.multiRemove([
        KEYS.USERS,
        KEYS.ASSIGNMENTS,
        KEYS.SESSIONS,
        KEYS.FEEDBACK,
        KEYS.INITIALIZED,
        KEYS.CURRENT_USER,
    ]);
    await initializeStorage();
}
