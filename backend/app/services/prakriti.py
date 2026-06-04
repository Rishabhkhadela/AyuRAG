"""Scoring for the 6-question Prakriti assessment defined in
`src/components/modals/Questions.ts`. Each question has 3 options; option index
0 → Vata, 1 → Pitta, 2 → Kapha. The frontend sends the option label as the
answer text, so we map by exact label."""

from collections import Counter

# Exact labels from Questions.ts. Update both sides if either changes.
_LABEL_TO_DOSHA: dict[str, str] = {
    # Q1
    "Thin, bony, prominent joints, hard to gain weight": "Vata",
    "Medium build, muscular, steady weight": "Pitta",
    "Large, solid, heavy, gains weight easily": "Kapha",
    # Q2
    "Dry, rough, thin, cool, tans easily": "Vata",
    "Warm, oily, sensitive, reddish, prone to acne": "Pitta",
    "Thick, smooth, moist, cool, pale": "Kapha",
    # Q3
    "Irregular appetite, gas, bloating, constipation": "Vata",
    "Strong appetite, intense hunger, heartburn": "Pitta",
    "Slow appetite, heaviness after meals, slow metabolism": "Kapha",
    # Q4
    "Light, restless, interrupted": "Vata",
    "Sound, medium duration, wake alert": "Pitta",
    "Deep, heavy, long, hard to wake": "Kapha",
    # Q5
    "Anxious, worried, fearful, overthinking": "Vata",
    "Irritable, angry, impatient, determined": "Pitta",
    "Calm, patient, slow to anger but holds grudges": "Kapha",
    # Q6
    "Cold, wind, dryness (Dislike Cold)": "Vata",
    "Heat, strong sun, humidity (Dislike Heat)": "Pitta",
    "Cold, damp, wet weather (Dislike Damp)": "Kapha",
}


def score(answers: list[dict]) -> tuple[str, str]:
    """Returns (dominant_dosha, reasoning)."""
    counts: Counter[str] = Counter()
    unmatched = 0
    for a in answers:
        d = _LABEL_TO_DOSHA.get((a.get("answer") or "").strip())
        if d:
            counts[d] += 1
        else:
            unmatched += 1

    if not counts:
        return "Vata", "Could not score answers; defaulting to Vata."

    # Deterministic tie-break: Vata > Pitta > Kapha
    order = {"Vata": 0, "Pitta": 1, "Kapha": 2}
    best = sorted(counts.items(), key=lambda kv: (-kv[1], order.get(kv[0], 99)))[0][0]

    total = sum(counts.values())
    parts = ", ".join(f"{d} {n}/{total}" for d, n in counts.most_common())
    reason = (
        f"Predominantly {best} based on the assessment ({parts})."
        + (f" {unmatched} answer(s) could not be scored." if unmatched else "")
    )
    return best, reason
