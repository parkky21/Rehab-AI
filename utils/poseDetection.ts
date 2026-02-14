/**
 * Pose Detection Utilities
 * Used to calculate angles between body landmarks for exercise rep counting.
 */

export interface Landmark {
    x: number;
    y: number;
    z?: number;
    visibility?: number;
}

/**
 * Calculate the angle at point B given three points A, B, C.
 * Returns angle in degrees (0-180).
 */
export function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
    const radians =
        Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs((radians * 180) / Math.PI);
    if (angle > 180) angle = 360 - angle;
    return angle;
}

/**
 * Track exercise state for rep counting.
 */
export type RepPhase = 'up' | 'down' | 'transition';

export interface ExerciseState {
    phase: RepPhase;
    repCount: number;
    lastAngle: number;
    formScores: number[];
    repStartTime: number;
    repDurations: number[];
    minAngles: number[];
    maxAngles: number[];
    currentMinAngle: number;
    currentMaxAngle: number;
}

export function createInitialState(): ExerciseState {
    return {
        phase: 'up',
        repCount: 0,
        lastAngle: 180,
        formScores: [],
        repStartTime: Date.now(),
        repDurations: [],
        minAngles: [],
        maxAngles: [],
        currentMinAngle: 180,
        currentMaxAngle: 0,
    };
}

interface RepCheckConfig {
    downAngle: number;
    upAngle: number;
}

/**
 * Process a new angle reading and determine if a rep was completed.
 * Returns updated state and whether a rep was just completed.
 */
export function processAngle(
    state: ExerciseState,
    angle: number,
    config: RepCheckConfig
): { state: ExerciseState; repCompleted: boolean; formScore: number } {
    const newState = { ...state };
    let repCompleted = false;
    let formScore = 0;

    // Track min/max angles for the current rep
    newState.currentMinAngle = Math.min(state.currentMinAngle, angle);
    newState.currentMaxAngle = Math.max(state.currentMaxAngle, angle);
    newState.lastAngle = angle;

    // Determine if exercise goes "up first then down" or "down first then up"
    const isUpFirst = config.upAngle > config.downAngle;

    if (isUpFirst) {
        // Exercise like squats: starts at high angle → goes low → comes back high
        if (state.phase === 'up' && angle <= config.downAngle) {
            newState.phase = 'down';
        } else if (state.phase === 'down' && angle >= config.upAngle) {
            newState.phase = 'up';
            repCompleted = true;
        }
    } else {
        // Exercise like bicep curls: starts extended → curls up (low angle) → extends
        if (state.phase === 'up' && angle >= config.downAngle) {
            // arm extended
            newState.phase = 'down';
            newState.repStartTime = Date.now();
        } else if (state.phase === 'down' && angle <= config.upAngle) {
            // arm curled
            newState.phase = 'up';
            repCompleted = true;
        }
    }

    if (repCompleted) {
        newState.repCount += 1;
        const repDuration = (Date.now() - state.repStartTime) / 1000;
        newState.repDurations.push(repDuration);
        newState.minAngles.push(newState.currentMinAngle);
        newState.maxAngles.push(newState.currentMaxAngle);
        newState.repStartTime = Date.now();

        // Calculate form score based on how close angles are to targets
        const minAngleDiff = Math.abs(newState.currentMinAngle - Math.min(config.downAngle, config.upAngle));
        const maxAngleDiff = Math.abs(newState.currentMaxAngle - Math.max(config.downAngle, config.upAngle));
        formScore = Math.max(0, Math.min(100, 100 - (minAngleDiff + maxAngleDiff)));
        newState.formScores.push(formScore);

        // Reset per-rep tracking
        newState.currentMinAngle = 180;
        newState.currentMaxAngle = 0;
    }

    return { state: newState, repCompleted, formScore };
}

/**
 * Generate a session summary from exercise state
 */
export function generateSessionSummary(state: ExerciseState) {
    const avgFormScore =
        state.formScores.length > 0
            ? Math.round(
                state.formScores.reduce((a, b) => a + b, 0) / state.formScores.length
            )
            : 0;
    const avgRepDuration =
        state.repDurations.length > 0
            ? state.repDurations.reduce((a, b) => a + b, 0) / state.repDurations.length
            : 0;

    return {
        totalReps: state.repCount,
        avgFormScore,
        avgRepDuration: Math.round(avgRepDuration * 10) / 10,
        formScores: state.formScores,
        repDurations: state.repDurations,
    };
}
