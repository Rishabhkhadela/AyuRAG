export const Questionnaire = [
    {
        q_id: 1,
        topic: "Body Frame & Weight",
        question: "How would you describe your body structure and tendency to gain weight?",
        options: [
            { label: "Thin, bony, prominent joints, hard to gain weight" },
            { label: "Medium build, muscular, steady weight" },
            {
                label: "Large, solid, heavy, gains weight easily",
                // isOtherOption: true 
            }
        ]
    },
    {
        q_id: 2,
        topic: "Skin Texture",
        question: "What is your skin typically like?",
        options: [
            { label: "Dry, rough, thin, cool, tans easily" },
            { label: "Warm, oily, sensitive, reddish, prone to acne" },
            { label: "Thick, smooth, moist, cool, pale" }
        ]
    },
    {
        q_id: 3,
        topic: "Digestion & Appetite",
        question: "How is your digestion and hunger?",
        options: [
            { label: "Irregular appetite, gas, bloating, constipation" },
            { label: "Strong appetite, intense hunger, heartburn" },
            {
                label: "Slow appetite, heaviness after meals, slow metabolism",
                // isOtherOption: true 
            }
        ]
    },
    {
        q_id: 4,
        topic: "Sleep Pattern",
        question: "How do you usually sleep?",
        options: [
            { label: "Light, restless, interrupted" },
            { label: "Sound, medium duration, wake alert" },
            { label: "Deep, heavy, long, hard to wake" }
        ]
    },
    {
        q_id: 5,
        topic: "Temperament & Emotions",
        question: "How do you react under stress?",
        options: [
            { label: "Anxious, worried, fearful, overthinking" },
            { label: "Irritable, angry, impatient, determined" },
            { label: "Calm, patient, slow to anger but holds grudges" }
        ]
    },
    {
        q_id: 6,
        topic: "Weather Distaste",
        question: "Which weather bothers you the most?",
        options: [
            { label: "Cold, wind, dryness (Dislike Cold)" },
            { label: "Heat, strong sun, humidity (Dislike Heat)" },
            { label: "Cold, damp, wet weather (Dislike Damp)" }
        ]
    }
];
