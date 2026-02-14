export interface ExerciseDefinition {
    id: string;
    name: string;
    description: string;
    targetMuscles: string[];
    difficulty: 'Easy' | 'Medium' | 'Hard';
    instructions: string[];
    icon: string;
    color: string;
    poseConfig: {
        /** Landmark indices for angle calculation [A, B, C] → angle at B */
        landmarks: [number, number, number];
        /** Angle threshold for "down/contracted" position */
        downAngle: number;
        /** Angle threshold for "up/extended" position */
        upAngle: number;
        /** Which side to track primarily */
        side: 'left' | 'right' | 'both';
    };
}

// MediaPipe Pose Landmark indices
export const POSE_LANDMARKS = {
    LEFT_SHOULDER: 11,
    RIGHT_SHOULDER: 12,
    LEFT_ELBOW: 13,
    RIGHT_ELBOW: 14,
    LEFT_WRIST: 15,
    RIGHT_WRIST: 16,
    LEFT_HIP: 23,
    RIGHT_HIP: 24,
    LEFT_KNEE: 25,
    RIGHT_KNEE: 26,
    LEFT_ANKLE: 27,
    RIGHT_ANKLE: 28,
};

export const EXERCISES: ExerciseDefinition[] = [
    {
        id: 'squats',
        name: 'Squats',
        description:
            'A fundamental lower body exercise that targets your quadriceps, hamstrings, and glutes. Keep your back straight and feet shoulder-width apart.',
        targetMuscles: ['Quadriceps', 'Hamstrings', 'Glutes', 'Core'],
        difficulty: 'Medium',
        instructions: [
            'Stand with feet shoulder-width apart',
            'Keep your chest up and back straight',
            'Lower your body by bending your knees',
            'Go down until thighs are parallel to the floor',
            'Push through your heels to stand back up',
            'Keep your knees aligned with your toes',
        ],
        icon: '🦵',
        color: '#8B5CF6',
        poseConfig: {
            landmarks: [
                POSE_LANDMARKS.LEFT_HIP,
                POSE_LANDMARKS.LEFT_KNEE,
                POSE_LANDMARKS.LEFT_ANKLE,
            ],
            downAngle: 100,
            upAngle: 160,
            side: 'left',
        },
    },
    {
        id: 'bicep-curls',
        name: 'Bicep Curls',
        description:
            'An isolation exercise for building arm strength. Focus on controlled movement and avoid swinging the weight.',
        targetMuscles: ['Biceps', 'Forearms'],
        difficulty: 'Easy',
        instructions: [
            'Stand with arms at your sides',
            'Keep your elbows close to your body',
            'Curl your arms up by bending at the elbow',
            'Squeeze at the top of the movement',
            'Slowly lower back to starting position',
            'Maintain a controlled tempo throughout',
        ],
        icon: '💪',
        color: '#F43F5E',
        poseConfig: {
            landmarks: [
                POSE_LANDMARKS.LEFT_SHOULDER,
                POSE_LANDMARKS.LEFT_ELBOW,
                POSE_LANDMARKS.LEFT_WRIST,
            ],
            downAngle: 150,
            upAngle: 50,
            side: 'left',
        },
    },
    {
        id: 'shoulder-press',
        name: 'Shoulder Press',
        description:
            'Overhead pressing movement that targets the deltoids and upper body. Great for building shoulder stability and strength.',
        targetMuscles: ['Deltoids', 'Triceps', 'Upper Back'],
        difficulty: 'Medium',
        instructions: [
            'Start with arms at shoulder height, elbows bent at 90°',
            'Press your arms straight up overhead',
            'Fully extend your arms at the top',
            'Slowly lower back to starting position',
            'Keep your core engaged throughout',
            'Avoid arching your lower back',
        ],
        icon: '🏋️',
        color: '#3B82F6',
        poseConfig: {
            landmarks: [
                POSE_LANDMARKS.LEFT_ELBOW,
                POSE_LANDMARKS.LEFT_SHOULDER,
                POSE_LANDMARKS.LEFT_HIP,
            ],
            downAngle: 90,
            upAngle: 170,
            side: 'left',
        },
    },
    {
        id: 'lunges',
        name: 'Lunges',
        description:
            'A unilateral exercise that improves balance, coordination, and lower body strength. Essential for rehabilitation.',
        targetMuscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Calves'],
        difficulty: 'Hard',
        instructions: [
            'Stand tall with feet hip-width apart',
            'Step forward with one leg',
            'Lower your body until front thigh is parallel to ground',
            'Keep front knee over ankle, not past toes',
            'Push through front heel to return to start',
            'Alternate legs for each rep',
        ],
        icon: '🏃',
        color: '#10B981',
        poseConfig: {
            landmarks: [
                POSE_LANDMARKS.LEFT_HIP,
                POSE_LANDMARKS.LEFT_KNEE,
                POSE_LANDMARKS.LEFT_ANKLE,
            ],
            downAngle: 95,
            upAngle: 160,
            side: 'left',
        },
    },
];

export const getExerciseById = (id: string): ExerciseDefinition | undefined =>
    EXERCISES.find((e) => e.id === id);
